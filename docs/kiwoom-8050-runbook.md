# Kiwoom 8050 에러 진단 및 해결 Runbook

## 개요

**8050 에러란?**
- 키움 OpenAPI의 "지정단말기 인증 실패" 오류
- 서버의 egress IP가 키움에 등록된 IP와 불일치할 때 발생
- 원인: IPv6 사용, NAT Gateway EIP 미등록, Edge Runtime 배포 등

---

## 1. 사전 체크리스트

### EC2 + EIP 환경 점검

| 항목 | 확인 방법 | 기대값 |
|------|----------|--------|
| EIP 할당 여부 | AWS Console > EC2 > Elastic IPs | EIP가 인스턴스에 연결됨 |
| 서브넷 유형 | VPC > Subnets | Public Subnet (IGW 연결) |
| 라우팅 테이블 | VPC > Route Tables | 0.0.0.0/0 → IGW |
| 보안 그룹 | EC2 > Security Groups | Outbound: 443 허용 |
| 키움 등록 IP | 키움 개발자센터 | 서버 EIP와 동일 |

### Private Subnet + NAT Gateway 환경 점검

| 항목 | 확인 방법 | 기대값 |
|------|----------|--------|
| NAT Gateway EIP | VPC > NAT Gateways | NAT Gateway에 EIP 할당됨 |
| 라우팅 테이블 | VPC > Route Tables | 0.0.0.0/0 → NAT Gateway |
| 키움 등록 IP | 키움 개발자센터 | **NAT Gateway의 EIP** 등록 |

> **중요**: Private Subnet에서는 EC2 인스턴스의 EIP가 아닌, NAT Gateway의 EIP를 키움에 등록해야 합니다!

---

## 2. 진단 엔드포인트 사용법

### /api/debug/egress 호출

```bash
# 개발 환경에서 자동 활성화
curl http://localhost:3000/api/debug/egress | jq

# 프로덕션에서는 환경변수 필요
# ENABLE_DEBUG_ENDPOINT=1 설정 후 재배포
curl https://your-domain.com/api/debug/egress | jq
```

### 예시 응답 (정상)

```json
{
  "timestamp": "2024-12-22T06:00:00.000Z",
  "publicIp": "13.125.xxx.xxx",
  "publicIpSource": "ipify.org",
  "ipSources": [
    { "ip": "13.125.xxx.xxx", "source": "ipify.org" },
    { "ip": "13.125.xxx.xxx", "source": "ifconfig.me" },
    { "ip": "13.125.xxx.xxx", "source": "icanhazip.com" }
  ],
  "ipMismatch": false,
  "serverInfo": {
    "hostname": "ip-10-0-1-123",
    "platform": "linux",
    "arch": "x64",
    "nodeVersion": "v20.10.0",
    "runtime": "nodejs",
    "pid": 12345,
    "uptime": 3600
  },
  "aws": {
    "instanceId": "i-0abc123def456",
    "region": "ap-northeast-2"
  },
  "network": {
    "kiwoomDnsLookup": {
      "ipv4": ["xxx.xxx.xxx.xxx"],
      "ipv6": [],
      "preferredFamily": "IPv4"
    }
  },
  "warnings": [],
  "diagnosticHints": [
    "Verify this publicIp (13.125.xxx.xxx) matches the IP registered in Kiwoom Developer Center."
  ]
}
```

### 예시 응답 (IP 불일치 감지)

```json
{
  "publicIp": "13.125.100.1",
  "ipSources": [
    { "ip": "13.125.100.1", "source": "ipify.org" },
    { "ip": "13.125.200.2", "source": "ifconfig.me" },
    { "ip": "13.125.100.1", "source": "icanhazip.com" }
  ],
  "ipMismatch": true,
  "warnings": [
    "CRITICAL: IP mismatch detected across sources: 13.125.100.1, 13.125.200.2. Check NAT/routing configuration."
  ],
  "diagnosticHints": [
    "IP mismatch detected! This may indicate multiple NAT paths or load balancer issues.",
    "Run on EC2: curl -4 https://api.ipify.org && curl -4 https://ifconfig.me/ip"
  ]
}
```

---

## 3. 브라우저 vs EC2 IP 비교 진단

### 핵심 진단: 두 IP가 일치해야 함

8050 에러의 원인을 특정하려면 **브라우저에서 호출한 /api/debug/egress**와 **EC2 내부에서 직접 curl한 IP**를 비교해야 합니다.

#### Step 1: 브라우저에서 /api/debug/egress 호출
```bash
# 프로덕션 도메인으로 호출
curl https://your-domain.com/api/debug/egress | jq '.publicIp, .ipSources'
```

**결과 예시:**
```json
"13.125.100.1"
[
  { "ip": "13.125.100.1", "source": "ipify.org" },
  { "ip": "13.125.100.1", "source": "ifconfig.me" }
]
```

#### Step 2: EC2 인스턴스에 SSH 접속 후 직접 확인
```bash
# EC2 인스턴스에서 실행 (IPv4 강제 -4 옵션)
curl -4 https://api.ipify.org
curl -4 https://ifconfig.me/ip
curl -4 https://ipv4.icanhazip.com
```

#### Step 3: 비교 및 결론

| 상황 | 브라우저 /api/debug/egress | EC2 curl -4 | 원인 | 해결책 |
|------|---------------------------|-------------|------|--------|
| **정상** | 13.125.100.1 | 13.125.100.1 | - | 키움에 이 IP 등록 |
| **불일치 1** | 13.125.100.1 | 13.125.200.2 | ALB/CloudFront 경유 | NAT Gateway EIP 등록, 또는 직접 EC2 배포 |
| **불일치 2** | 변동 IP | 고정 IP | 컨테이너/Serverless 환경 | EC2 + EIP로 전환 |
| **불일치 3** | IPv6 주소 | IPv4 주소 | 코드에서 IPv4 강제 누락 | hardened-client 사용 확인 |

> **결론**: 두 IP가 다르면 **인프라 라우팅 문제**(NAT/서브넷/IGW/ALB 설정)입니다.
> 코드 수정으로는 해결 불가하며, AWS 네트워크 구성을 변경해야 합니다.

---

## 4. Kiwoom 호출 로그 분석

### 로그에 포함된 필드 (v2 - publicIp 추가)

```json
{
  "_type": "kiwoom_network",
  "phase": "request",
  "clientRequestId": "chart-1703232000000-abc1",
  "internalRequestId": "kw_1703232000123_xyz789",
  "method": "POST",
  "url": "https://api.kiwoom.com/api/dostk/chart",
  "hostname": "api.kiwoom.com",
  "resolvedIp": "xxx.xxx.xxx.xxx",
  "family": 4,
  "publicIp": "13.125.100.1",
  "serverHostname": "ip-10-0-1-123",
  "instanceId": "i-0abc123def456",
  "awsRegion": "ap-northeast-2",
  "nodeEnv": "production",
  "timestamp": "2024-12-22T06:00:00.123Z"
}
```

### 8050 에러 로그 예시 (publicIp 포함)

```json
{
  "_type": "kiwoom_network",
  "phase": "error",
  "clientRequestId": "chart-1703232000000-abc1",
  "internalRequestId": "kw_1703232000123_xyz789",
  "method": "POST",
  "url": "https://api.kiwoom.com/api/dostk/chart",
  "hostname": "api.kiwoom.com",
  "publicIp": "13.125.200.2",
  "serverHostname": "ip-10-0-2-456",
  "instanceId": "i-0def789abc123",
  "returnCode": 8050,
  "errorMessage": "지정단말기 인증에 실패했습니다",
  "is8050": true,
  "timestamp": "2024-12-22T06:00:00.435Z"
}
```

### 어느 서버가 다른 IP로 나갔는지 찾기

```bash
# CloudWatch Logs Insights 쿼리
fields @timestamp, publicIp, serverHostname, instanceId, is8050
| filter _type = "kiwoom_network" and phase = "error" and is8050 = true
| sort @timestamp desc
| limit 100

# 또는 grep으로 분석
grep '"is8050":true' /var/log/app.log | jq '{publicIp, serverHostname, instanceId, timestamp}'
```

**분석 포인트:**
- `publicIp`가 키움 등록 IP와 다른 로그를 찾음
- 해당 `serverHostname` 또는 `instanceId`로 문제 서버 특정
- 해당 서버의 라우팅 테이블/NAT 설정 확인

---

## 5. 8050 발생 시 확인 순서

### Step 1: egress IP 확인 (다중 소스)
```bash
curl https://your-domain.com/api/debug/egress | jq '{publicIp, ipSources, ipMismatch}'
```
→ `ipMismatch: true`면 라우팅 문제

### Step 2: EC2에서 직접 IP 확인
```bash
# EC2에 SSH 접속 후
curl -4 https://api.ipify.org
curl -4 https://ifconfig.me/ip
```
→ 브라우저 결과와 다르면 인프라 문제

### Step 3: 로그에서 publicIp 확인
```bash
grep "kiwoom_network" /var/log/app.log | jq 'select(.is8050==true) | {publicIp, serverHostname, instanceId}'
```
→ 8050 발생 시 어떤 IP로 나갔는지 확인

### Step 4: DNS 선호도 확인
```bash
curl https://your-domain.com/api/debug/egress | jq '.network.kiwoomDnsLookup.preferredFamily'
```
→ "IPv4"여야 함. "IPv6"면 코드 문제

### Step 5: Runtime 확인
```bash
curl -I https://your-domain.com/api/chart/005930 | grep -i x-vercel
```
→ Edge runtime이면 8050 발생 가능. Node.js runtime 필수.

---

## 6. 수정된 파일 목록

### IPv4 강제 적용
- `src/lib/kiwoom/fetch/hardened-client.ts` - 공유 IPv4 Axios 클라이언트
- `src/lib/kiwoom/fetch/kiwoom-fetch.ts` - IPv4 HTTPS Agent 사용
- `src/lib/kiwoom/token/server-token-request.ts` - 토큰 발급도 IPv4 강제
- `src/lib/kiwoom/api/stock-info.ts` - 종목정보도 IPv4 강제

### Public IP 조회
- `src/lib/net/public-egress-ip.ts` - 다중 소스 IPv4 egress IP 조회

### Runtime 고정 (runtime="nodejs")
- `src/app/api/kiwoom/token/route.ts`
- `src/app/api/kiwoom/quote/[code]/route.ts`
- `src/app/api/kiwoom/investor/[code]/route.ts`
- `src/app/api/chart/[symbol]/route.ts`
- `src/app/api/stocks/list/route.ts`
- `src/app/api/stocks/search/route.ts`
- `src/app/api/stocks/[code]/basic/route.ts`
- `src/app/api/stocks/[code]/ai-commentary/route.ts`
- `src/app/api/compare/route.ts`
- `src/app/api/compare/[code]/route.ts`
- `src/app/api/compare/recommended/route.ts`
- `src/app/api/compare/stocks/route.ts`
- `src/app/api/stock/search/route.ts`

### 클라이언트 보호
- `src/lib/constants/kiwoom.ts` - 안전한 상수만 노출
- `src/lib/constants/kiwoom-server.ts` - API URL은 server-only

---

## 7. 검증 체크리스트

### A. 브라우저 검증
- [ ] Network 탭에서 `api.kiwoom.com` 요청 0개
- [ ] 모든 API 요청이 `/api/*` 경로로 전송됨

### B. egress IP 검증 (핵심!)
- [ ] `/api/debug/egress`의 `publicIp`가 키움 등록 IP와 동일
- [ ] `ipMismatch: false` 확인
- [ ] 모든 `ipSources`가 동일한 IP 반환
- [ ] EC2 SSH 접속 후 `curl -4 https://api.ipify.org` 결과가 동일

### C. 서버 로그 검증
- [ ] 모든 `kiwoom_network` 로그에 `publicIp` 필드 존재
- [ ] `resolvedIp`가 IPv4 형식이고, `family`가 4
- [ ] `clientRequestId`와 `internalRequestId` 연결 가능
- [ ] 8050 에러 시 `publicIp`로 문제 서버 특정 가능

### D. 로컬 환경
- [ ] 로컬에서는 8050 발생 (정상 - 로컬 IP는 미등록)
- [ ] EC2 환경에서는 정상 응답

---

## 8. 자주 묻는 질문

### Q: 여전히 8050이 발생합니다
A: 다음을 순서대로 확인:
1. `/api/debug/egress`로 실제 egress IP 확인
2. EC2에서 `curl -4 https://api.ipify.org`로 직접 확인
3. 두 IP가 다르면 **인프라 라우팅 문제** → AWS 네트워크 설정 확인
4. 동일하면 해당 IP가 키움 개발자센터에 등록되었는지 확인
5. NAT Gateway 사용 시, NAT의 EIP를 등록했는지 확인

### Q: ipMismatch: true가 나옵니다
A: 다중 경로로 트래픽이 나가고 있습니다.
- ALB/NLB 뒤에 여러 NAT Gateway가 있는 경우
- Auto Scaling으로 여러 서브넷에 인스턴스가 분산된 경우
- **해결책**: 모든 NAT Gateway EIP를 키움에 등록하거나, 단일 NAT로 통합

### Q: 로그에서 publicIp가 null입니다
A: 첫 요청 시 캐시가 없어서 null일 수 있습니다.
- 이후 요청에서는 캐시된 IP가 표시됨 (5분 TTL)
- 모든 요청에서 null이면 외부 IP 조회 서비스 접근 문제

### Q: IPv6로 나가는 것 같습니다
A: `hardened-client.ts`의 `ipv4HttpsAgent`가 적용되었는지 확인:
```typescript
const ipv4HttpsAgent = new https.Agent({
  keepAlive: true,
  lookup: ((hostname, options, callback) => {
    dns.lookup(hostname, { ...options, family: 4 }, callback);
  }) as typeof dns.lookup,
});
```

### Q: Vercel에서 배포하면 8050이 발생합니다
A: Vercel의 Serverless/Edge는 IP 제어가 불가능합니다.
EC2나 ECS with EIP 환경이 필요합니다.

---

## 9. 인프라 문제 판단 흐름도

```
브라우저 /api/debug/egress 호출
         ↓
    publicIp 확인
         ↓
EC2 SSH 접속 → curl -4 https://api.ipify.org
         ↓
┌─────────────────────────────────────┐
│         두 IP가 동일한가?            │
└─────────────────────────────────────┘
         ↓                    ↓
        YES                   NO
         ↓                    ↓
  키움에 등록된 IP와       인프라 라우팅 문제!
  일치하는지 확인          ↓
         ↓                확인 사항:
┌───────────────┐         • NAT Gateway 경유 여부
│ 일치하면 정상 │         • ALB/NLB 설정
│ 불일치면 등록 │         • 라우팅 테이블
└───────────────┘         • 서브넷 설정
                          → AWS 네트워크 수정 필요
```

---

## 10. 연락처

문제 해결이 되지 않을 경우:
1. `/api/debug/egress` 응답 전체 (JSON)
2. EC2에서 `curl -4 https://api.ipify.org` 결과
3. 8050 발생 시 서버 로그 (`kiwoom_network` 로그)
4. 키움 개발자센터 등록 IP 스크린샷
5. AWS VPC/NAT/라우팅 테이블 설정 스크린샷

을 첨부하여 담당자에게 문의하세요.
