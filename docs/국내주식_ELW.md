# 국내주식_ELW


메뉴 위치 국내주식 > ELW > ELW일별민감도지표요청(ka10048)
API 명 ELW일별민감도지표요청
API ID ka10048
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/elw
Format JSON
Content-Type application/json;charset=UTF-8
개요
Request
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header authorization 접근토큰 String Y 1000토큰 지정시 토큰타입("Bearer") 붙혀서 호출 
 예) Bearer Egicyx...
Header cont-yn 연속조회여부 String N 1응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 cont-yn값 세팅
Header next-key 연속조회키 String N 50응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 next-key값 세팅
Body stk_cd 종목코드 String Y 6 
Response
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header cont-yn 연속조회여부 String N 1 다음 데이터가 있을시 Y값 전달
Header next-key 연속조회키 String N 50 다음 데이터가 있을시 다음 키값 전달
Body elwdaly_snst_ix ELW일별민감도지표 LIST N 
Body - dt 일자 String N 20 
Body - iv IV String N 20 
Body - delta 델타 String N 20 
Body - gam 감마 String N 20 
Body - theta 쎄타 String N 20 
Body - vega 베가 String N 20 
Body - law 로 String N 20 
Body - lp LP String N 20 
Request Example
{
    "stk_cd": "57JBHH"
136 / 526
Request Example
}
Response Example
{
    "elwdaly_snst_ix": [
        {
            "dt": "000000",
            "iv": "1901",
            "delta": "126664",
            "gam": "5436",
            "theta": "-5271886",
            "vega": "41752995",
            "law": "13982453",
            "lp": "0"
        },
        {
            "dt": "000000",
            "iv": "1901",
            "delta": "126664",
            "gam": "5436",
            "theta": "-5271886",
            "vega": "41752995",
            "law": "13982453",
            "lp": "0"
        },
        {
            "dt": "000000",
            "iv": "1901",
            "delta": "126664",
            "gam": "5436",
            "theta": "-5271886",
            "vega": "41752995",
            "law": "13982453",
            "lp": "0"
        },
        {
            "dt": "000000",
            "iv": "1901",
            "delta": "126664",
            "gam": "5436",
            "theta": "-5271886",
            "vega": "41752995",
            "law": "13982453",
            "lp": "0"
        },
        {
            "dt": "000000",
            "iv": "1901",
            "delta": "126664",
            "gam": "5436",
            "theta": "-5271886",
            "vega": "41752995",
            "law": "13982453",
            "lp": "0"
        },
        {
            "dt": "000000",
            "iv": "1901",
            "delta": "126664",
            "gam": "5436",
            "theta": "-5271886",
            "vega": "41752995",
            "law": "13982453",
            "lp": "0"
        },
        {
            "dt": "000000",
            "iv": "1901",
            "delta": "126664",
            "gam": "5436",
            "theta": "-5271886",
            "vega": "41752995",
            "law": "13982453",
            "lp": "0"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
137 / 526
Response Example
}
138 / 526
키움 REST API



메뉴 위치 국내주식 > ELW > ELW민감도지표요청(ka10050)
API 명 ELW민감도지표요청
API ID ka10050
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/elw
Format JSON
Content-Type application/json;charset=UTF-8
개요
Request
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header authorization 접근토큰 String Y 1000토큰 지정시 토큰타입("Bearer") 붙혀서 호출 
 예) Bearer Egicyx...
Header cont-yn 연속조회여부 String N 1응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 cont-yn값 세팅
Header next-key 연속조회키 String N 50응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 next-key값 세팅
Body stk_cd 종목코드 String Y 6 
Response
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header cont-yn 연속조회여부 String N 1 다음 데이터가 있을시 Y값 전달
Header next-key 연속조회키 String N 50 다음 데이터가 있을시 다음 키값 전달
Body elwsnst_ix_array ELW민감도지표배열 LIST N 
Body - cntr_tm 체결시간 String N 20 
Body - cur_prc 현재가 String N 20 
Body - elwtheory_pric ELW이론가 String N 20 
Body - iv IV String N 20 
Body - delta 델타 String N 20 
Body - gam 감마 String N 20 
Body - theta 쎄타 String N 20 
Body - vega 베가 String N 20 
Body - law 로 String N 20 
Body - lp LP String N 20 
139 / 526
Request Example
{
    "stk_cd": "57JBHH"
}
Response Example
{
    "elwsnst_ix_array": [
        {
            "cntr_tm": "095820",
            "cur_prc": "5",
            "elwtheory_pric": "4",
            "iv": "3336",
            "delta": "7128",
            "gam": "904",
            "theta": "-2026231",
            "vega": "1299294",
            "law": "95218",
            "lp": "0"
        },
        {
            "cntr_tm": "095730",
            "cur_prc": "5",
            "elwtheory_pric": "4",
            "iv": "3342",
            "delta": "7119",
            "gam": "902",
            "theta": "-2026391",
            "vega": "1297498",
            "law": "95078",
            "lp": "0"
        },
        {
            "cntr_tm": "095640",
            "cur_prc": "5",
            "elwtheory_pric": "4",
            "iv": "3345",
            "delta": "7114",
            "gam": "900",
            "theta": "-2026285",
            "vega": "1296585",
            "law": "95012",
            "lp": "0"
        },
        {
            "cntr_tm": "095550",
            "cur_prc": "5",
            "elwtheory_pric": "4",
            "iv": "3346",
            "delta": "7111",
            "gam": "900",
            "theta": "-2026075",
            "vega": "1296025",
            "law": "94974",
            "lp": "0"
        },
        {
            "cntr_tm": "095500",
            "cur_prc": "5",
            "elwtheory_pric": "4",
            "iv": "3339",
            "delta": "7121",
            "gam": "902",
            "theta": "-2025002",
            "vega": "1298269",
            "law": "95168",
            "lp": "0"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
140 / 526
키움 REST API



메뉴 위치 국내주식 > ELW > ELW가격급등락요청(ka30001)
API 명 ELW가격급등락요청
API ID ka30001
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/elw
Format JSON
Content-Type application/json;charset=UTF-8
개요
Request
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header authorization 접근토큰 String Y 1000토큰 지정시 토큰타입("Bearer") 붙혀서 호출 
 예) Bearer Egicyx...
Header cont-yn 연속조회여부 String N 1응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 cont-yn값 세팅
Header next-key 연속조회키 String N 50응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 next-key값 세팅
Body flu_tp 등락구분 String Y 1 1:급등, 2:급락
Body tm_tp 시간구분 String Y 1 1:분전, 2:일전
Body tm 시간 String Y 2 분 혹은 일입력 (예 1, 3, 5)
Body trde_qty_tp 거래량구분 String Y 40:전체, 10:만주이상, 50:5만주이상, 100:10만주이상,
300:30만주이상, 500:50만주이상, 1000:백만주이상
Body isscomp_cd 발행사코드 String Y 12전체:000000000000, 한국투자증권:3, 미래대우:5, 신영:6,
NK투자증권:12, KB증권:17
Body bsis_aset_cd 기초자산코드 String Y 12전체:000000000000, KOSPI200:201, KOSDAQ150:150,
삼성전자:005930, KT:030200..
Body rght_tp 권리구분 String Y 3000:전체, 001:콜, 002:풋, 003:DC, 004:DP, 005:EX,
006:조기종료콜, 007:조기종료풋
Body lpcd LP코드 String Y 12전체:000000000000, 한국투자증권:3, 미래대우:5, 신영:6,
NK투자증권:12, KB증권:17
Body trde_end_elwskip 거래종료ELW제외 String Y 1 0:포함, 1:제외
Response
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header cont-yn 연속조회여부 String N 1 다음 데이터가 있을시 Y값 전달
Header next-key 연속조회키 String N 50 다음 데이터가 있을시 다음 키값 전달
Body base_pric_tm 기준가시간 String N 20 
277 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body elwpric_jmpflu ELW가격급등락 LIST N 
Body - stk_cd 종목코드 String N 20 
Body - rank 순위 String N 20 
Body - stk_nm 종목명 String N 40 
Body - pre_sig 대비기호 String N 20 
Body - pred_pre 전일대비 String N 20 
Body- trde_end_elwbase_
pric거래종료ELW기준가 String N 20 
Body - cur_prc 현재가 String N 20 
Body - base_pre 기준대비 String N 20 
Body - trde_qty 거래량 String N 20 
Body - jmp_rt 급등율 String N 20 
Request Example
{
    "flu_tp": "1",
    "tm_tp": "2",
    "tm": "1",
    "trde_qty_tp": "0",
    "isscomp_cd": "000000000000",
    "bsis_aset_cd": "000000000000",
    "rght_tp": "000",
    "lpcd": "000000000000",
    "trde_end_elwskip": "0"
}
Response Example
{
    "base_pric_tm": "기준가(11/21)",
    "elwpric_jmpflu": [
        {
            "stk_cd": "57JBHH",
            "rank": "1",
            "stk_nm": "한국JBHHKOSPI200풋",
            "pre_sig": "2",
            "pred_pre": "+10",
            "trde_end_elwbase_pric": "20",
            "cur_prc": "+30",
            "base_pre": "10",
            "trde_qty": "30",
            "jmp_rt": "+50.00"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
278 / 526
키움 REST API



메뉴 위치 국내주식 > ELW > 거래원별ELW순매매상위요청(ka30002)
API 명 거래원별ELW순매매상위요청
API ID ka30002
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/elw
Format JSON
Content-Type application/json;charset=UTF-8
개요
Request
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header authorization 접근토큰 String Y 1000토큰 지정시 토큰타입("Bearer") 붙혀서 호출 
 예) Bearer Egicyx...
Header cont-yn 연속조회여부 String N 1응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 cont-yn값 세팅
Header next-key 연속조회키 String N 50응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 next-key값 세팅
Body isscomp_cd 발행사코드 String Y 33자리, 영웅문4 0273화면참조 (교보:001, 신한금융투자:002,
한국투자증권:003, 대신:004, 미래대우:005, ,,,)
Body trde_qty_tp 거래량구분 String Y 40:전체, 5:5천주, 10:만주, 50:5만주, 100:10만주, 500:50만주,
1000:백만주
Body trde_tp 매매구분 String Y 1 1:순매수, 2:순매도
Body dt 기간 String Y 2 1:전일, 5:5일, 10:10일, 40:40일, 60:60일
Body trde_end_elwskip 거래종료ELW제외 String Y 1 0:포함, 1:제외
Response
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header cont-yn 연속조회여부 String N 1 다음 데이터가 있을시 Y값 전달
Header next-key 연속조회키 String N 50 다음 데이터가 있을시 다음 키값 전달
Bodytrde_ori_elwnettrde_
upper거래원별ELW순매매
상위LIST N 
Body - stk_cd 종목코드 String N 20 
Body - stk_nm 종목명 String N 40 
Body - stkpc_flu 주가등락 String N 20 
Body - flu_rt 등락율 String N 20 
Body - trde_qty 거래량 String N 20 
279 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body - netprps 순매수 String N 20 
Body - buy_trde_qty 매수거래량 String N 20 
Body - sel_trde_qty 매도거래량 String N 20 
Request Example
{
    "isscomp_cd": "003",
    "trde_qty_tp": "0",
    "trde_tp": "2",
    "dt": "60",
    "trde_end_elwskip": "0"
}
Response Example
{
    "trde_ori_elwnettrde_upper": [
        {
            "stk_cd": "57JBHH",
            "stk_nm": "한국JBHHKOSPI200풋",
            "stkpc_flu": "--3140",
            "flu_rt": "-88.95",
            "trde_qty": "500290",
            "netprps": "--846970",
            "buy_trde_qty": "+719140",
            "sel_trde_qty": "-1566110"
        },
        {
            "stk_cd": "57JBHH",
            "stk_nm": "한국JBHHKOSPI200풋",
            "stkpc_flu": "+205",
            "flu_rt": "+73.21",
            "trde_qty": "4950000",
            "netprps": "--108850",
            "buy_trde_qty": "+52450",
            "sel_trde_qty": "-161300"
        },
        {
            "stk_cd": "57JBHH",
            "stk_nm": "한국JBHHKOSPI200풋",
            "stkpc_flu": "+340",
            "flu_rt": "+115.25",
            "trde_qty": "60",
            "netprps": "--73960",
            "buy_trde_qty": "+29560",
            "sel_trde_qty": "-103520"
        },
        {
            "stk_cd": "57JBHH",
            "stk_nm": "한국JBHHKOSPI200풋",
            "stkpc_flu": "--65",
            "flu_rt": "-86.67",
            "trde_qty": "20",
            "netprps": "--23550",
            "buy_trde_qty": "+422800",
            "sel_trde_qty": "-446350"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
280 / 526
키움 REST API



메뉴 위치 국내주식 > ELW > ELWLP보유일별추이요청(ka30003)
API 명 ELWLP보유일별추이요청
API ID ka30003
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/elw
Format JSON
Content-Type application/json;charset=UTF-8
개요
Request
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header authorization 접근토큰 String Y 1000토큰 지정시 토큰타입("Bearer") 붙혀서 호출 
 예) Bearer Egicyx...
Header cont-yn 연속조회여부 String N 1응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 cont-yn값 세팅
Header next-key 연속조회키 String N 50응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 next-key값 세팅
Body bsis_aset_cd 기초자산코드 String Y 12 
Body base_dt 기준일자 String Y 8 YYYYMMDD
Response
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header cont-yn 연속조회여부 String N 1 다음 데이터가 있을시 Y값 전달
Header next-key 연속조회키 String N 50 다음 데이터가 있을시 다음 키값 전달
Body elwlpposs_daly_trnsn ELWLP보유일별추이 LIST N 
Body - dt 일자 String N 20 
Body - cur_prc 현재가 String N 20 
Body - pre_tp 대비구분 String N 20 
Body - pred_pre 전일대비 String N 20 
Body - flu_rt 등락율 String N 20 
Body - trde_qty 거래량 String N 20 
Body - trde_prica 거래대금 String N 20 
Body - chg_qty 변동수량 String N 20 
Body - lprmnd_qty LP보유수량 String N 20 
281 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body - wght 비중 String N 20 
Request Example
{
    "bsis_aset_cd": "57KJ99",
    "base_dt": "20241122"
}
Response Example
{
    "elwlpposs_daly_trnsn": [
        {
            "dt": "20241122",
            "cur_prc": "-125700",
            "pre_tp": "5",
            "pred_pre": "-900",
            "flu_rt": "-0.71",
            "trde_qty": "54",
            "trde_prica": "7",
            "chg_qty": "0",
            "lprmnd_qty": "0",
            "wght": "0.00"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
282 / 526
키움 REST API



메뉴 위치 국내주식 > ELW > ELW괴리율요청(ka30004)
API 명 ELW괴리율요청
API ID ka30004
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/elw
Format JSON
Content-Type application/json;charset=UTF-8
개요
Request
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header authorization 접근토큰 String Y 1000토큰 지정시 토큰타입("Bearer") 붙혀서 호출 
 예) Bearer Egicyx...
Header cont-yn 연속조회여부 String N 1응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 cont-yn값 세팅
Header next-key 연속조회키 String N 50응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 next-key값 세팅
Body isscomp_cd 발행사코드 String Y 12전체:000000000000, 한국투자증권:3, 미래대우:5, 신영:6,
NK투자증권:12, KB증권:17
Body bsis_aset_cd 기초자산코드 String Y 12전체:000000000000, KOSPI200:201, KOSDAQ150:150,
삼성전자:005930, KT:030200..
Body rght_tp 권리구분 String Y 3000: 전체, 001: 콜, 002: 풋, 003: DC, 004: DP, 005: EX, 006:
조기종료콜, 007: 조기종료풋
Body lpcd LP코드 String Y 12전체:000000000000, 한국투자증권:3, 미래대우:5, 신영:6,
NK투자증권:12, KB증권:17
Body trde_end_elwskip 거래종료ELW제외 String Y 1 1:거래종료ELW제외, 0:거래종료ELW포함
Response
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header cont-yn 연속조회여부 String N 1 다음 데이터가 있을시 Y값 전달
Header next-key 연속조회키 String N 50 다음 데이터가 있을시 다음 키값 전달
Body elwdispty_rt ELW괴리율 LIST N 
Body - stk_cd 종목코드 String N 20 
Body - isscomp_nm 발행사명 String N 20 
Body - sqnc 회차 String N 20 
Body - base_aset_nm 기초자산명 String N 20 
283 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body - rght_tp 권리구분 String N 20 
Body - dispty_rt 괴리율 String N 20 
Body - basis 베이시스 String N 20 
Body - srvive_dys 잔존일수 String N 20 
Body - theory_pric 이론가 String N 20 
Body - cur_prc 현재가 String N 20 
Body - pre_tp 대비구분 String N 20 
Body - pred_pre 전일대비 String N 20 
Body - flu_rt 등락율 String N 20 
Body - trde_qty 거래량 String N 20 
Body - stk_nm 종목명 String N 40 
Request Example
{
    "isscomp_cd": "000000000000",
    "bsis_aset_cd": "000000000000",
    "rght_tp": "000",
    "lpcd": "000000000000",
    "trde_end_elwskip": "0"
}
Response Example
{
    "elwdispty_rt": [
        {
            "stk_cd": "57JBHH",
            "isscomp_nm": "키움증권",
            "sqnc": "KK27",
            "base_aset_nm": "삼성전자",
            "rght_tp": "콜",
            "dispty_rt": "0",
            "basis": "+5.00",
            "srvive_dys": "21",
            "theory_pric": "0",
            "cur_prc": "5",
            "pre_tp": "3",
            "pred_pre": "0",
            "flu_rt": "0.00",
            "trde_qty": "0",
            "stk_nm": "한국JBHHKOSPI200풋"
        },
        {
            "stk_cd": "57JBHH",
            "isscomp_nm": "키움증권",
            "sqnc": "KL57",
            "base_aset_nm": "삼성전자",
            "rght_tp": "콜",
            "dispty_rt": "0",
            "basis": "+10.00",
            "srvive_dys": "49",
            "theory_pric": "0",
            "cur_prc": "10",
            "pre_tp": "3",
            "pred_pre": "0",
            "flu_rt": "0.00",
            "trde_qty": "0",
            "stk_nm": "한국JBHHKOSPI200풋"
        },
        {
            "stk_cd": "57JBHH",
            "isscomp_nm": "키움증권",
            "sqnc": "KK28",
            "base_aset_nm": "삼성전자",
284 / 526
Response Example
            "rght_tp": "콜",
            "dispty_rt": "0",
            "basis": "+5.00",
            "srvive_dys": "49",
            "theory_pric": "0",
            "cur_prc": "5",
            "pre_tp": "3",
            "pred_pre": "0",
            "flu_rt": "0.00",
            "trde_qty": "0",
            "stk_nm": "한국JBHHKOSPI200풋"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
285 / 526
키움 REST API



메뉴 위치 국내주식 > ELW > ELW등락율순위요청(ka30009)
API 명 ELW등락율순위요청
API ID ka30009
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/elw
Format JSON
Content-Type application/json;charset=UTF-8
개요
Request
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header authorization 접근토큰 String Y 1000토큰 지정시 토큰타입("Bearer") 붙혀서 호출 
 예) Bearer Egicyx...
Header cont-yn 연속조회여부 String N 1응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 cont-yn값 세팅
Header next-key 연속조회키 String N 50응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 next-key값 세팅
Body sort_tp 정렬구분 String Y 1 1:상승률, 2:상승폭, 3:하락률, 4:하락폭
Body rght_tp 권리구분 String Y 3000:전체, 001:콜, 002:풋, 003:DC, 004:DP, 006:조기종료콜,
007:조기종료풋
Body trde_end_skip 거래종료제외 String Y 1 1:거래종료제외, 0:거래종료포함
Response
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header cont-yn 연속조회여부 String N 1 다음 데이터가 있을시 Y값 전달
Header next-key 연속조회키 String N 50 다음 데이터가 있을시 다음 키값 전달
Body elwflu_rt_rank ELW등락율순위 LIST N 
Body - rank 순위 String N 20 
Body - stk_cd 종목코드 String N 20 
Body - stk_nm 종목명 String N 40 
Body - cur_prc 현재가 String N 20 
Body - pre_sig 대비기호 String N 20 
Body - pred_pre 전일대비 String N 20 
Body - flu_rt 등락률 String N 20 
Body - sel_req 매도잔량 String N 20 
289 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body - buy_req 매수잔량 String N 20 
Body - trde_qty 거래량 String N 20 
Body - trde_prica 거래대금 String N 20 
Request Example
{
    "sort_tp": "1",
    "rght_tp": "000",
    "trde_end_skip": "0"
}
Response Example
{
    "elwflu_rt_rank": [
        {
            "rank": "1",
            "stk_cd": "57JBHH",
            "stk_nm": "한국JBHHKOSPI200풋",
            "cur_prc": "+30",
            "pre_sig": "2",
            "pred_pre": "+10",
            "flu_rt": "+50.00",
            "sel_req": "0",
            "buy_req": "0",
            "trde_qty": "30",
            "trde_prica": "0"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
290 / 526
키움 REST API



메뉴 위치 국내주식 > ELW > ELW잔량순위요청(ka30010)
API 명 ELW잔량순위요청
API ID ka30010
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/elw
Format JSON
Content-Type application/json;charset=UTF-8
개요
Request
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header authorization 접근토큰 String Y 1000토큰 지정시 토큰타입("Bearer") 붙혀서 호출 
 예) Bearer Egicyx...
Header cont-yn 연속조회여부 String N 1응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 cont-yn값 세팅
Header next-key 연속조회키 String N 50응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 next-key값 세팅
Body sort_tp 정렬구분 String Y 1 1:순매수잔량상위, 2: 순매도 잔량상위
Body rght_tp 권리구분 String Y 3000: 전체, 001: 콜, 002: 풋, 003: DC, 004: DP, 006:
조기종료콜, 007: 조기종료풋
Body trde_end_skip 거래종료제외 String Y 1 1:거래종료제외, 0:거래종료포함
Response
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header cont-yn 연속조회여부 String N 1 다음 데이터가 있을시 Y값 전달
Header next-key 연속조회키 String N 50 다음 데이터가 있을시 다음 키값 전달
Body elwreq_rank ELW잔량순위 LIST N 
Body - stk_cd 종목코드 String N 20 
Body - rank 순위 String N 20 
Body - stk_nm 종목명 String N 40 
Body - cur_prc 현재가 String N 20 
Body - pre_sig 대비기호 String N 20 
Body - pred_pre 전일대비 String N 20 
Body - flu_rt 등락률 String N 20 
Body - trde_qty 거래량 String N 20 
291 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body - sel_req 매도잔량 String N 20 
Body - buy_req 매수잔량 String N 20 
Body - netprps_req 순매수잔량 String N 20 
Body - trde_prica 거래대금 String N 20 
Request Example
{
    "sort_tp": "1",
    "rght_tp": "000",
    "trde_end_skip": "0"
}
Response Example
{
    "elwreq_rank": [
        {
            "stk_cd": "57JBHH",
            "rank": "1",
            "stk_nm": "한국JBHHKOSPI200풋",
            "cur_prc": "170",
            "pre_sig": "3",
            "pred_pre": "0",
            "flu_rt": "0.00",
            "trde_qty": "0",
            "sel_req": "0",
            "buy_req": "20",
            "netprps_req": "20",
            "trde_prica": "0"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
292 / 526
키움 REST API



메뉴 위치 국내주식 > ELW > ELW근접율요청(ka30011)
API 명 ELW근접율요청
API ID ka30011
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/elw
Format JSON
Content-Type application/json;charset=UTF-8
개요
Request
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header authorization 접근토큰 String Y 1000토큰 지정시 토큰타입("Bearer") 붙혀서 호출 
 예) Bearer Egicyx...
Header cont-yn 연속조회여부 String N 1응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 cont-yn값 세팅
Header next-key 연속조회키 String N 50응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 next-key값 세팅
Body stk_cd 종목코드 String Y 6 
Response
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header cont-yn 연속조회여부 String N 1 다음 데이터가 있을시 Y값 전달
Header next-key 연속조회키 String N 50 다음 데이터가 있을시 다음 키값 전달
Body elwalacc_rt ELW근접율 LIST N 
Body - stk_cd 종목코드 String N 20 
Body - stk_nm 종목명 String N 40 
Body - cur_prc 현재가 String N 20 
Body - pre_sig 대비기호 String N 20 
Body - pred_pre 전일대비 String N 20 
Body - flu_rt 등락율 String N 20 
Body - acc_trde_qty 누적거래량 String N 20 
Body - alacc_rt 근접율 String N 20 
Request Example
{
    "stk_cd": "57JBHH"
293 / 526
Request Example
}
Response Example
{
    "elwalacc_rt": [
        {
            "stk_cd": "201",
            "stk_nm": "KOSPI200",
            "cur_prc": "+431.78",
            "pre_sig": "2",
            "pred_pre": "+0.03",
            "flu_rt": "+0.01",
            "acc_trde_qty": "31",
            "alacc_rt": "0.00"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
294 / 526
키움 REST API



메뉴 위치 국내주식 > ELW > ELW종목상세정보요청(ka30012)
API 명 ELW종목상세정보요청
API ID ka30012
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/elw
Format JSON
Content-Type application/json;charset=UTF-8
개요
Request
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header authorization 접근토큰 String Y 1000토큰 지정시 토큰타입("Bearer") 붙혀서 호출 
 예) Bearer Egicyx...
Header cont-yn 연속조회여부 String N 1응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 cont-yn값 세팅
Header next-key 연속조회키 String N 50응답 Header의 연속조회여부값이 Y일 경우 다음데이터
요청시 응답 Header의 next-key값 세팅
Body stk_cd 종목코드 String Y 6 
Response
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header cont-yn 연속조회여부 String N 1 다음 데이터가 있을시 Y값 전달
Header next-key 연속조회키 String N 50 다음 데이터가 있을시 다음 키값 전달
Body aset_cd 자산코드 String N 20 
Body cur_prc 현재가 String N 20 
Body pred_pre_sig 전일대비기호 String N 20 
Body pred_pre 전일대비 String N 20 
Body flu_rt 등락율 String N 20 
Body lpmmcm_nm LP회원사명 String N 20 
Body lpmmcm_nm_1 LP회원사명1 String N 20 
Body lpmmcm_nm_2 LP회원사명2 String N 20 
Body elwrght_cntn ELW권리내용 String N 20 
Body elwexpr_evlt_pric ELW만기평가가격 String N 20 
Body elwtheory_pric ELW이론가 String N 20 
295 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body dispty_rt 괴리율 String N 20 
Body elwinnr_vltl ELW내재변동성 String N 20 
Body exp_rght_pric 예상권리가 String N 20 
Body elwpl_qutr_rt ELW손익분기율 String N 20 
Body elwexec_pric ELW행사가 String N 20 
Body elwcnvt_rt ELW전환비율 String N 20 
Body elwcmpn_rt ELW보상율 String N 20 
Body elwpric_rising_part_rt ELW가격상승참여율 String N 20 
Body elwrght_type ELW권리유형 String N 20 
Body elwsrvive_dys ELW잔존일수 String N 20 
Body stkcnt 주식수 String N 20 
Body elwlpord_pos ELWLP주문가능 String N 20 
Body lpposs_rt LP보유비율 String N 20 
Body lprmnd_qty LP보유수량 String N 20 
Body elwspread ELW스프레드 String N 20 
Body elwprty ELW패리티 String N 20 
Body elwgear ELW기어링 String N 20 
Body elwflo_dt ELW상장일 String N 20 
Body elwfin_trde_dt ELW최종거래일 String N 20 
Body expr_dt 만기일 String N 20 
Body exec_dt 행사일 String N 20 
Body lpsuply_end_dt LP공급종료일 String N 20 
Body elwpay_dt ELW지급일 String N 20 
Body elwinvt_ix_comput ELW투자지표산출 String N 
Body elwpay_agnt ELW지급대리인 String N 
Body elwappr_way ELW결재방법 String N 
Body elwrght_exec_way ELW권리행사방식 String N 
Body elwpblicte_orgn ELW발행기관 String N 
Body dcsn_pay_amt 확정지급액 String N 
Body kobarr KO베리어 String N 
Body iv IV String N 
Body clsprd_end_elwocr 종기종료ELW발생 String N 
Body bsis_aset_1 기초자산1 String N 
Body bsis_aset_comp_rt_1 기초자산구성비율1 String N 
Body bsis_aset_2 기초자산2 String N 
Body bsis_aset_comp_rt_2 기초자산구성비율2 String N 
Body bsis_aset_3 기초자산3 String N 
296 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body bsis_aset_comp_rt_3 기초자산구성비율3 String N 
Body bsis_aset_4 기초자산4 String N 
Body bsis_aset_comp_rt_4 기초자산구성비율4 String N 
Body bsis_aset_5 기초자산5 String N 
Body bsis_aset_comp_rt_5 기초자산구성비율5 String N 
Body fr_dt 평가시작일자 String N 
Body to_dt 평가종료일자 String N 
Body fr_tm 평가시작시간 String N 
Body evlt_end_tm 평가종료시간 String N 
Body evlt_pric 평가가격 String N 
Body evlt_fnsh_yn 평가완료여부 String N 
Body all_hgst_pric 전체최고가 String N 
Body all_lwst_pric 전체최저가 String N 
Body imaf_hgst_pric 직후최고가 String N 
Body imaf_lwst_pric 직후최저가 String N 
Bodysndhalf_mrkt_hgst_p
ric후반장최고가 String N 
Bodysndhalf_mrkt_lwst_pr
ic후반장최저가 String N 
Request Example
{
    "stk_cd": "57JBHH"
}
Response Example
{
    "aset_cd":"201",
    "cur_prc":"10",
    "pred_pre_sig":"3",
    "pred_pre":"0",
    "flu_rt":"0.00",
    "lpmmcm_nm":"",
    "lpmmcm_nm_1":"키움증권",
    "lpmmcm_nm_2":"",
    "elwrght_cntn":"만기평가가격이 행사가격 초과인 경우,
     1워런트당 (만기평가가격-행사가격)*전환비율",
    "elwexpr_evlt_pric":"최종거래일 종가",
    "elwtheory_pric":"27412",
    "dispty_rt":"--96.35",
    "elwinnr_vltl":"1901",
    "exp_rght_pric":"3179.00",
    "elwpl_qutr_rt":"--7.33",
    "elwexec_pric":"400.00",
    "elwcnvt_rt":"100.0000",
    "elwcmpn_rt":"0.00",
    "elwpric_rising_part_rt":"0.00",
    "elwrght_type":"CALL",
    "elwsrvive_dys":"15",
    "stkcnt":"8000",
    "elwlpord_pos":"가능",
    "lpposs_rt":"+95.20",
    "lprmnd_qty":"7615830",
    "elwspread":"15.00",
    "elwprty":"107.94",
    "elwgear":"4317.90",
297 / 526
Response Example
    "elwflo_dt":"20240124",
    "elwfin_trde_dt":"20241212",
    "expr_dt":"20241216",
    "exec_dt":"20241216",
    "lpsuply_end_dt":"20241212",
    "elwpay_dt":"20241218",
    "elwinvt_ix_comput":"산출종목",
    "elwpay_agnt":"국민은행증권타운지점",
    "elwappr_way":"현금 결제",
    "elwrght_exec_way":"유럽형",
    "elwpblicte_orgn":"키움증권(주)",
    "dcsn_pay_amt":"0.000",
    "kobarr":"0",
    "iv":"0.00",
    "clsprd_end_elwocr":"",
    "bsis_aset_1":"KOSPI200",
    "bsis_aset_comp_rt_1":"0.00",
    "bsis_aset_2":"",
    "bsis_aset_comp_rt_2":"0.00",
    "bsis_aset_3":"",
    "bsis_aset_comp_rt_3":"0.00",
    "bsis_aset_4":"",
    "bsis_aset_comp_rt_4":"0.00",
    "bsis_aset_5":"",
    "bsis_aset_comp_rt_5":"0.00",
    "fr_dt":"",
    "to_dt":"",
    "fr_tm":"",
    "evlt_end_tm":"",
    "evlt_pric":"",
    "evlt_fnsh_yn":"",
    "all_hgst_pric":"0.00",
    "all_lwst_pric":"0.00",
    "imaf_hgst_pric":"0.00",
    "imaf_lwst_pric":"0.00",
    "sndhalf_mrkt_hgst_pric":"0.00",
    "sndhalf_mrkt_lwst_pric":"0.00",
    "return_code":0,
    "return_msg":"정상적으로 처리되었습니다"
}
298 / 526
키움 REST API


