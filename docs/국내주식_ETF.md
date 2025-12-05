# 국내주식_ETF


메뉴 위치 국내주식 > ETF > ETF수익율요청(ka40001)
API 명 ETF수익율요청
API ID ka40001
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/etf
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
Body etfobjt_idex_cd ETF대상지수코드 String Y 3 
Body dt 기간 String Y 1 0:1주, 1:1달, 2:6개월, 3:1년
Response
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header cont-yn 연속조회여부 String N 1 다음 데이터가 있을시 Y값 전달
Header next-key 연속조회키 String N 50 다음 데이터가 있을시 다음 키값 전달
Body etfprft_rt_lst ETF수익율 LIST N 
Body - etfprft_rt ETF수익률 String N 20 
Body - cntr_prft_rt 체결수익률 String N 20 
Body - for_netprps_qty 외인순매수수량 String N 20 
Body - orgn_netprps_qty 기관순매수수량 String N 20 
Request Example
{
    "stk_cd": "069500",
    "etfobjt_idex_cd": "207",
    "dt": "3"
}
299 / 526
Response Example
{
    "etfprft_rt_lst": [
        {
            "etfprft_rt": "-1.33",
            "cntr_prft_rt": "-1.75",
            "for_netprps_qty": "0",
            "orgn_netprps_qty": ""
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
300 / 526
키움 REST API



메뉴 위치 국내주식 > ETF > ETF일별추이요청(ka40003)
API 명 ETF일별추이요청
API ID ka40003
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/etf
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
Body etfdaly_trnsn ETF일별추이 LIST N 
Body - cntr_dt 체결일자 String N 20 
Body - cur_prc 현재가 String N 20 
Body - pre_sig 대비기호 String N 20 
Body - pred_pre 전일대비 String N 20 
Body - pre_rt 대비율 String N 20 
Body - trde_qty 거래량 String N 20 
Body - nav NAV String N 20 
Body - acc_trde_prica 누적거래대금 String N 20 
Body - navidex_dispty_rt NAV/지수괴리율 String N 20 
Body - navetfdispty_rt NAV/ETF괴리율 String N 20 
303 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body - trace_eor_rt 추적오차율 String N 20 
Body - trace_cur_prc 추적현재가 String N 20 
Body - trace_pred_pre 추적전일대비 String N 20 
Body - trace_pre_sig 추적대비기호 String N 20 
Request Example
{
    "stk_cd": "069500"
}
Response Example
{
    "etfdaly_trnsn": [
        {
            "cntr_dt": "20241125",
            "cur_prc": "100535",
            "pre_sig": "0",
            "pred_pre": "0",
            "pre_rt": "0.00",
            "trde_qty": "0",
            "nav": "0.00",
            "acc_trde_prica": "0",
            "navidex_dispty_rt": "0.00",
            "navetfdispty_rt": "0.00",
            "trace_eor_rt": "0",
            "trace_cur_prc": "0",
            "trace_pred_pre": "0",
            "trace_pre_sig": "3"
        },
        {
            "cntr_dt": "20241122",
            "cur_prc": "100535",
            "pre_sig": "0",
            "pred_pre": "0",
            "pre_rt": "0.00",
            "trde_qty": "0",
            "nav": "+100584.57",
            "acc_trde_prica": "0",
            "navidex_dispty_rt": "0.00",
            "navetfdispty_rt": "-0.05",
            "trace_eor_rt": "0",
            "trace_cur_prc": "0",
            "trace_pred_pre": "0",
            "trace_pre_sig": "3"
        },
        {
            "cntr_dt": "20241121",
            "cur_prc": "100535",
            "pre_sig": "0",
            "pred_pre": "0",
            "pre_rt": "0.00",
            "trde_qty": "0",
            "nav": "+100563.36",
            "acc_trde_prica": "0",
            "navidex_dispty_rt": "0.00",
            "navetfdispty_rt": "-0.03",
            "trace_eor_rt": "0",
            "trace_cur_prc": "0",
            "trace_pred_pre": "0",
            "trace_pre_sig": "3"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
304 / 526
키움 REST API



메뉴 위치 국내주식 > ETF > ETF전체시세요청(ka40004)
API 명 ETF전체시세요청
API ID ka40004
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/etf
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
Body txon_type 과세유형 String Y 10:전체, 1:비과세, 2:보유기간과세, 3:회사형, 4:외국,
5:비과세해외(보유기간관세)
Body navpre NAV대비 String Y 1 0:전체, 1:NAV > 전일종가, 2:NAV < 전일종가
Body mngmcomp 운용사 String Y 40000:전체, 3020:KODEX(삼성), 3027:KOSEF(키움),
3191:TIGER(미래에셋), 3228:KINDEX(한국투자),
3023:KStar(KB), 3022:아리랑(한화), 9999:기타운용사
Body txon_yn 과세여부 String Y 1 0:전체, 1:과세, 2:비과세
Body trace_idex 추적지수 String Y 1 0:전체
Body stex_tp 거래소구분 String Y 1 1:KRX, 2:NXT, 3:통합
Response
구분 Element 한글명 TypeRequire
dLength Description
Header api-id TR명 String Y 10 
Header cont-yn 연속조회여부 String N 1 다음 데이터가 있을시 Y값 전달
Header next-key 연속조회키 String N 50 다음 데이터가 있을시 다음 키값 전달
Body etfall_mrpr ETF전체시세 LIST N 
Body - stk_cd 종목코드 String N 20 
Body - stk_cls 종목분류 String N 20 
Body - stk_nm 종목명 String N 40 
Body - close_pric 종가 String N 20 
305 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body - pre_sig 대비기호 String N 20 
Body - pred_pre 전일대비 String N 20 
Body - pre_rt 대비율 String N 20 
Body - trde_qty 거래량 String N 20 
Body - nav NAV String N 20 
Body - trace_eor_rt 추적오차율 String N 20 
Body - txbs 과표기준 String N 20 
Body - dvid_bf_base 배당전기준 String N 20 
Body - pred_dvida 전일배당금 String N 20 
Body - trace_idex_nm 추적지수명 String N 20 
Body - drng 배수 String N 20 
Body - trace_idex_cd 추적지수코드 String N 20 
Body - trace_idex 추적지수 String N 20 
Body - trace_flu_rt 추적등락율 String N 20 
Request Example
{
    "txon_type": "0",
    "navpre": "0",
    "mngmcomp": "0000",
    "txon_yn": "0",
    "trace_idex": "0",
    "stex_tp": "1"
}
Response Example
{
    "etfall_mrpr": [
        {
            "stk_cd": "069500",
            "stk_cls": "19",
            "stk_nm": "KODEX 200",
            "close_pric": "24200",
            "pre_sig": "3",
            "pred_pre": "0",
            "pre_rt": "0.00",
            "trde_qty": "0",
            "nav": "25137.83",
            "trace_eor_rt": "0.00",
            "txbs": "",
            "dvid_bf_base": "",
            "pred_dvida": "",
            "trace_idex_nm": "KOSPI100",
            "drng": "",
            "trace_idex_cd": "",
            "trace_idex": "24200",
            "trace_flu_rt": "0.00"
        },
        {
            "stk_cd": "069500",
            "stk_cls": "19",
            "stk_nm": "KODEX 200",
            "close_pric": "33120",
            "pre_sig": "3",
            "pred_pre": "0",
            "pre_rt": "0.00",
            "trde_qty": "0",
            "nav": "33351.27",
            "trace_eor_rt": "0.00",
            "txbs": "",
306 / 526
Response Example
            "dvid_bf_base": "",
            "pred_dvida": "",
            "trace_idex_nm": "KOSPI200",
            "drng": "",
            "trace_idex_cd": "",
            "trace_idex": "33120",
            "trace_flu_rt": "0.00"
        },
        {
            "stk_cd": "069660",
            "stk_cls": "19",
            "stk_nm": "KOSEF 200",
            "close_pric": "32090",
            "pre_sig": "3",
            "pred_pre": "0",
            "pre_rt": "0.00",
            "trde_qty": "0",
            "nav": "33316.97",
            "trace_eor_rt": "0.00",
            "txbs": "",
            "dvid_bf_base": "",
            "pred_dvida": "",
            "trace_idex_nm": "KOSPI200",
            "drng": "",
            "trace_idex_cd": "",
            "trace_idex": "32090",
            "trace_flu_rt": "0.00"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
307 / 526
키움 REST API



메뉴 위치 국내주식 > ETF > ETF시간대별추이요청(ka40006)
API 명 ETF시간대별추이요청
API ID ka40006
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/etf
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
Body stk_nm 종목명 String N 40 
Body etfobjt_idex_nm ETF대상지수명 String N 20 
Body wonju_pric 원주가격 String N 20 
Body etftxon_type ETF과세유형 String N 20 
Body etntxon_type ETN과세유형 String N 20 
Body etftisl_trnsn ETF시간대별추이 LIST N 
Body - tm 시간 String N 20 
Body - close_pric 종가 String N 20 
Body - pre_sig 대비기호 String N 20 
Body - pred_pre 전일대비 String N 20 
Body - flu_rt 등락율 String N 20 
308 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body - trde_qty 거래량 String N 20 
Body - nav NAV String N 20 
Body - trde_prica 거래대금 String N 20 
Body - navidex NAV지수 String N 20 
Body - navetf NAVETF String N 20 
Body - trace 추적 String N 20 
Body - trace_idex 추적지수 String N 20 
Body-
trace_idex_pred_pre추적지수전일대비 String N 20 
Body- trace_idex_pred_pr
e_sig추적지수전일대비기
호String N 20 
Request Example
{
    "stk_cd": "069500"
}
Response Example
{
    "stk_nm": "KODEX 200",
    "etfobjt_idex_nm": "KOSPI200",
    "wonju_pric": "-10",
    "etftxon_type": "보유기간과세",
    "etntxon_type": "보유기간과세",
    "etftisl_trnsn": [
        {
            "tm": "132211",
            "close_pric": "+4900",
            "pre_sig": "2",
            "pred_pre": "+450",
            "flu_rt": "+10.11",
            "trde_qty": "1",
            "nav": "-4548.33",
            "trde_prica": "0",
            "navidex": "-72.38",
            "navetf": "+7.18",
            "trace": "0.00",
            "trace_idex": "+164680",
            "trace_idex_pred_pre": "+123",
            "trace_idex_pred_pre_sig": "2"
        },
        {
            "tm": "132210",
            "close_pric": "+4900",
            "pre_sig": "2",
            "pred_pre": "+450",
            "flu_rt": "+10.11",
            "trde_qty": "1",
            "nav": "-4548.33",
            "trde_prica": "0",
            "navidex": "-72.38",
            "navetf": "+7.18",
            "trace": "0.00",
            "trace_idex": "+164680",
            "trace_idex_pred_pre": "+123",
            "trace_idex_pred_pre_sig": "2"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
309 / 526
키움 REST API



메뉴 위치 국내주식 > ETF > ETF시간대별체결요청(ka40007)
API 명 ETF시간대별체결요청
API ID ka40007
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/etf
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
Body stk_cls 종목분류 String N 20 
Body stk_nm 종목명 String N 40 
Body etfobjt_idex_nm ETF대상지수명 String N 20 
Body etfobjt_idex_cd ETF대상지수코드 String N 20 
Body objt_idex_pre_rt 대상지수대비율 String N 20 
Body wonju_pric 원주가격 String N 20 
Body etftisl_cntr_arrayETF시간대별체결배
열LIST N 
Body - cntr_tm 체결시간 String N 20 
Body - cur_prc 현재가 String N 20 
Body - pre_sig 대비기호 String N 20 
Body - pred_pre 전일대비 String N 20 
310 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body - trde_qty 거래량 String N 20 
Body - stex_tp 거래소구분 String N 20 KRX , NXT , 통합
Request Example
{
    "stk_cd": "069500"
}
Response Example
{
    "stk_cls": "20",
    "stk_nm": "KODEX 200",
    "etfobjt_idex_nm": "KOSPI200",
    "etfobjt_idex_cd": "207",
    "objt_idex_pre_rt": "10.00",
    "wonju_pric": "-10",
    "etftisl_cntr_array": [
        {
            "cntr_tm": "130747",
            "cur_prc": "+4900",
            "pre_sig": "2",
            "pred_pre": "+450",
            "trde_qty": "1",
            "stex_tp": "KRX"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
311 / 526
키움 REST API



메뉴 위치 국내주식 > ETF > ETF일자별체결요청(ka40008)
API 명 ETF일자별체결요청
API ID ka40008
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/etf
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
Body cntr_tm 체결시간 String N 20 
Body cur_prc 현재가 String N 20 
Body pre_sig 대비기호 String N 20 
Body pred_pre 전일대비 String N 20 
Body trde_qty 거래량 String N 20 
Body etfnetprps_qty_array ETF순매수수량배열 LIST N 
Body - dt 일자 String N 20 
Body - cur_prc_n 현재가n String N 20 
Body - pre_sig_n 대비기호n String N 20 
Body - pred_pre_n 전일대비n String N 20 
Body - acc_trde_qty 누적거래량 String N 20 
312 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body - for_netprps_qty 외인순매수수량 String N 20 
Body - orgn_netprps_qty 기관순매수수량 String N 20 
Request Example
{
    "stk_cd": "069500"
}
Response Example
{
    "cntr_tm": "130747",
    "cur_prc": "+4900",
    "pre_sig": "2",
    "pred_pre": "+450",
    "trde_qty": "1",
    "etfnetprps_qty_array": [
        {
            "dt": "20241125",
            "cur_prc_n": "+4900",
            "pre_sig_n": "2",
            "pred_pre_n": "+450",
            "acc_trde_qty": "1",
            "for_netprps_qty": "0",
            "orgn_netprps_qty": "0"
        },
        {
            "dt": "20241122",
            "cur_prc_n": "-4450",
            "pre_sig_n": "5",
            "pred_pre_n": "-60",
            "acc_trde_qty": "46",
            "for_netprps_qty": "--10558895",
            "orgn_netprps_qty": "0"
        },
        {
            "dt": "20241121",
            "cur_prc_n": "4510",
            "pre_sig_n": "3",
            "pred_pre_n": "0",
            "acc_trde_qty": "0",
            "for_netprps_qty": "--8894146",
            "orgn_netprps_qty": "0"
        },
        {
            "dt": "20241120",
            "cur_prc_n": "-4510",
            "pre_sig_n": "5",
            "pred_pre_n": "-160",
            "acc_trde_qty": "0",
            "for_netprps_qty": "--3073507",
            "orgn_netprps_qty": "0"
        },
        {
            "dt": "20241119",
            "cur_prc_n": "+4670",
            "pre_sig_n": "2",
            "pred_pre_n": "+160",
            "acc_trde_qty": "94",
            "for_netprps_qty": "--2902200",
            "orgn_netprps_qty": "0"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
313 / 526
키움 REST API



메뉴 위치 국내주식 > ETF > ETF시간대별체결요청(ka40009)
API 명 ETF시간대별체결요청
API ID ka40009
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/etf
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
Body etfnavarray ETFNAV배열 LIST N 
Body - nav NAV String N 20 
Body - navpred_pre NAV전일대비 String N 20 
Body - navflu_rt NAV등락율 String N 20 
Body - trace_eor_rt 추적오차율 String N 20 
Body - dispty_rt 괴리율 String N 20 
Body - stkcnt 주식수 String N 20 
Body - base_pric 기준가 String N 20 
Body - for_rmnd_qty 외인보유수량 String N 20 
Body - repl_pric 대용가 String N 20 
Body - conv_pric 환산가격 String N 20 
314 / 526
Response
구분 Element 한글명 TypeRequire
dLength Description
Body - drstk DR/주 String N 20 
Body - wonju_pric 원주가격 String N 20 
Request Example
{
    "stk_cd": "069500"
}
Response Example
{
    "etfnavarray": [
        {
            "nav": "",
            "navpred_pre": "",
            "navflu_rt": "",
            "trace_eor_rt": "",
            "dispty_rt": "",
            "stkcnt": "133100",
            "base_pric": "4450",
            "for_rmnd_qty": "",
            "repl_pric": "",
            "conv_pric": "",
            "drstk": "",
            "wonju_pric": ""
        },
        {
            "nav": "",
            "navpred_pre": "",
            "navflu_rt": "",
            "trace_eor_rt": "",
            "dispty_rt": "",
            "stkcnt": "133100",
            "base_pric": "4510",
            "for_rmnd_qty": "",
            "repl_pric": "",
            "conv_pric": "",
            "drstk": "",
            "wonju_pric": ""
        },
        {
            "nav": "",
            "navpred_pre": "",
            "navflu_rt": "",
            "trace_eor_rt": "",
            "dispty_rt": "",
            "stkcnt": "133100",
            "base_pric": "4510",
            "for_rmnd_qty": "",
            "repl_pric": "",
            "conv_pric": "",
            "drstk": "",
            "wonju_pric": ""
        },
        {
            "nav": "",
            "navpred_pre": "",
            "navflu_rt": "",
            "trace_eor_rt": "",
            "dispty_rt": "",
            "stkcnt": "133100",
            "base_pric": "4670",
            "for_rmnd_qty": "",
            "repl_pric": "",
            "conv_pric": "",
            "drstk": "",
            "wonju_pric": ""
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
315 / 526
키움 REST API



메뉴 위치 국내주식 > ETF > ETF시간대별추이요청(ka40010)
API 명 ETF시간대별추이요청
API ID ka40010
기본정보
Method POST
운영 도메인 https://api.kiwoom.com
모의투자 도메인 https://mockapi.kiwoom.com(KRX만 지원가능)
URL /api/dostk/etf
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
Body etftisl_trnsn ETF시간대별추이 LIST N 
Body - cur_prc 현재가 String N 20 
Body - pre_sig 대비기호 String N 20 
Body - pred_pre 전일대비 String N 20 
Body - trde_qty 거래량 String N 20 
Body - for_netprps 외인순매수 String N 20 
Request Example
{
    "stk_cd": "069500"
}
Response Example
{
    "etftisl_trnsn": [
316 / 526
Response Example
        {
            "cur_prc": "4450",
            "pre_sig": "3",
            "pred_pre": "0",
            "trde_qty": "0",
            "for_netprps": "0"
        },
        {
            "cur_prc": "-4450",
            "pre_sig": "5",
            "pred_pre": "-60",
            "trde_qty": "46",
            "for_netprps": "--10558895"
        },
        {
            "cur_prc": "4510",
            "pre_sig": "3",
            "pred_pre": "0",
            "trde_qty": "0",
            "for_netprps": "--8894146"
        },
        {
            "cur_prc": "-4510",
            "pre_sig": "5",
            "pred_pre": "-160",
            "trde_qty": "0",
            "for_netprps": "--3073507"
        },
        {
            "cur_prc": "+4670",
            "pre_sig": "2",
            "pred_pre": "+160",
            "trde_qty": "94",
            "for_netprps": "--2902200"
        },
        {
            "cur_prc": "-4510",
            "pre_sig": "5",
            "pred_pre": "-275",
            "trde_qty": "0",
            "for_netprps": "--1249609"
        },
        {
            "cur_prc": "-4510",
            "pre_sig": "5",
            "pred_pre": "-315",
            "trde_qty": "0",
            "for_netprps": "--2634816"
        },
        {
            "cur_prc": "-4510",
            "pre_sig": "5",
            "pred_pre": "-285",
            "trde_qty": "0",
            "for_netprps": "--2365477"
        },
        {
            "cur_prc": "-4450",
            "pre_sig": "5",
            "pred_pre": "-225",
            "trde_qty": "6",
            "for_netprps": "--571909"
        }
    ],
    "return_code": 0,
    "return_msg": "정상적으로 처리되었습니다"
}
317 / 526
키움 REST API


