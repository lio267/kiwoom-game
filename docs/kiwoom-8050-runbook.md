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
  "serverInfo": {
    "hostname": "ip-10-0-1-123",
    "platform": "linux",
    "arch": "x64",
    "nodeVersion": "v20.10.0",
    "runtime": "nodejs"
  },
  "environment": {
    "NODE_ENV": "production",
    "AWS_REGION": "ap-northeast-2"
  },
  "network": {
    "kiwoomDnsLookup": {
      "ipv4": ["xxx.xxx.xxx.xxx"],
      "ipv6": [],
      "preferredFamily": "IPv4"
    }
  },
  "warnings": []
}
```

### 예시 응답 (문제 있음)

```json
{
  "publicIp": "2001:db8::1",
  "network": {
    "kiwoomDnsLookup": {
      "preferredFamily": "IPv6"
    }
  },
  "warnings": [
    "CRITICAL: System prefers IPv6 for api.kiwoom.com - EIP is IPv4, this will cause 8050!"
  ]
}
```

---

## 3. Kiwoom 호출 로그 분석

### 성공 로그 예시

```json
// 요청 로그
{
  "_type": "kiwoom_request",
  "clientRequestId": "chart-1703232000000-abc1",
  "internalRequestId": "kw_1703232000123_xyz789",
  "tr": "ka10081",
  "path": "/api/dostk/chart",
  "hostname": "api.kiwoom.com",
  "resolvedIp": "xxx.xxx.xxx.xxx",
  "family": 4,
  "serverHostname": "ip-10-0-1-123",
  "awsRegion": "ap-northeast-2",
  "timestamp": "2024-12-22T06:00:00.123Z"
}

// 응답 로그
{
  "_type": "kiwoom_response",
  "clientRequestId": "chart-1703232000000-abc1",
  "internalRequestId": "kw_1703232000123_xyz789",
  "tr": "ka10081",
  "status": "success",
  "durationMs": 245,
  "returnCode": 0,
  "timestamp": "2024-12-22T06:00:00.368Z"
}
```

### 8050 에러 로그 예시

```json
{
  "_type": "kiwoom_response",
  "clientRequestId": "chart-1703232000000-abc1",
  "internalRequestId": "kw_1703232000123_xyz789",
  "tr": "ka10081",
  "status": "error",
  "durationMs": 312,
  "errorCode": 8050,
  "errorMessage": "지정단말기 인증에 실패했습니다",
  "is8050": true,
  "timestamp": "2024-12-22T06:00:00.435Z"
}
```

---

## 4. 8050 발생 시 확인 순서

### Step 1: egress IP 확인
```bash
curl https://your-domain.com/api/debug/egress | jq '.publicIp'
```
→ 키움 개발자센터에 등록된 IP와 비교

### Step 2: DNS 선호도 확인
```bash
curl https://your-domain.com/api/debug/egress | jq '.network.kiwoomDnsLookup.preferredFamily'
```
→ "IPv4"여야 함. "IPv6"면 코드 문제

### Step 3: 서버 로그에서 resolvedIp 확인
```bash
# CloudWatch Logs 또는 서버 로그에서
grep "kiwoom_request" /var/log/app.log | jq '.resolvedIp, .family'
```
→ `resolvedIp`가 IPv4 형식이고, `family`가 4여야 함

### Step 4: 브라우저 Network 탭 확인
- Chrome DevTools > Network 탭
- `api.kiwoom.com` 요청이 **0개**여야 함
- 모든 요청은 `/api/*` 로 가야 함

### Step 5: Runtime 확인
```bash
curl -I https://your-domain.com/api/chart/005930 | grep -i x-vercel
```
→ Edge runtime이면 8050 발생 가능. Node.js runtime 필수.

---

## 5. 수정된 파일 목록

### IPv4 강제 적용
- `src/lib/kiwoom/fetch/hardened-client.ts` - 공유 IPv4 Axios 클라이언트
- `src/lib/kiwoom/fetch/kiwoom-fetch.ts` - IPv4 HTTPS Agent 사용
- `src/lib/kiwoom/token/server-token-request.ts` - 토큰 발급도 IPv4 강제
- `src/lib/kiwoom/api/stock-info.ts` - 종목정보도 IPv4 강제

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

## 6. 검증 체크리스트

### A. 브라우저 검증
- [ ] Network 탭에서 `api.kiwoom.com` 요청 0개
- [ ] 모든 API 요청이 `/api/*` 경로로 전송됨

### B. 서버 로그 검증
- [ ] 모든 `kiwoom_request` 로그에 `resolvedIp` 필드 존재
- [ ] `family: 4` (IPv4) 확인
- [ ] `clientRequestId`와 `internalRequestId` 연결 가능

### C. egress IP 검증
- [ ] `/api/debug/egress`의 `publicIp`가 키움 등록 IP와 동일
- [ ] `preferredFamily`가 "IPv4"

### D. 로컬 환경
- [ ] 로컬에서는 8050 발생 (정상 - 로컬 IP는 미등록)
- [ ] EC2 환경에서는 정상 응답

---

## 7. 자주 묻는 질문

### Q: 여전히 8050이 발생합니다
A: 다음을 순서대로 확인:
1. `/api/debug/egress`로 실제 egress IP 확인
2. 해당 IP가 키움 개발자센터에 등록되었는지 확인
3. NAT Gateway 사용 시, NAT의 EIP를 등록했는지 확인

### Q: IPv6로 나가는 것 같습니다
A: `kiwoom-fetch.ts`의 `ipv4HttpsAgent`가 적용되었는지 확인:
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

## 8. 연락처

문제 해결이 되지 않을 경우:
1. 서버 로그 전체 (JSON 형식)
2. `/api/debug/egress` 응답
3. 키움 개발자센터 등록 IP 스크린샷

을 첨부하여 담당자에게 문의하세요.
