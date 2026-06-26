import { Box, Button, Divider, Modal, Typography } from '@mui/material';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import SesstionError from '../cards/SesstionError';
import { EventSourcePolyfill } from 'event-source-polyfill';
import { getBaseURL } from "../../api/Axios";

const API_URL = `${getBaseURL()}/api/v1/util/ping_test`;

const PingTest = ({flag, show, onHide, pingData}) => {
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    
    const [startTest, setStartTest] = useState(false);
    const [respData, setRespData] = useState([]);
    const sseRef = useRef(null);
    const scrollRef = useRef(null);

    const displayName = flag
        ? `${pingData?.sgw_nm || "이름 없음"} (${pingData?.sgw_ip || "IP 없음"})`
        : `${pingData?.dvc_nm || "이름 없음"} (${pingData?.dvc_coa || "IP 없음"})`;

    const style = useMemo(() => ({
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '600px',
        minWidth: '600px',
        height: 'auto', // 뷰포트 기준 높이 설정
        bgcolor: 'background.paper',
        boxShadow: 24,
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []); // VNEditState가 변경될 때마다 스타일을 재계산

    const pingTest = async () => {
        if (sseRef.current) {
            sseRef.current.close(); // 기존 SSE 종료
        }

        setRespData([]); // 기존 데이터 초기화
        setStartTest(true);

        setupSSE();
    }

    const setupSSE = () => {
        const EventSource = EventSourcePolyfill || window.EventSource;
        let addr = flag ? `${API_URL}/sgw` : `${API_URL}/device`;

        sseRef.current = new EventSource(`${addr}/id/${String(pingData.dvc_id)}`, {
            headers: {
                Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
            },
            withCredentials: true,
            heartbeatTimeout: 40000,
        });

        sseRef.current.onopen = () => {
            console.log("SSE connection success");
        };

        sseRef.current.onerror = (error) => {
            console.error("SSE connection error:", error);
            setErrorMessage("PING 테스트 중 오류가 발생했습니다.");
            stopTest(); // 에러 발생 시 SSE 종료
        };

        sseRef.current.onmessage = (event) => {
            console.log("onmessage:", event);
        };

        sseRef.current.addEventListener("ping_result", (event) => {
            const recvData = JSON.parse(event.data);
            let str = `목적지: ${recvData.ip}, 
                       송신: ${recvData.packets_sent}, 
                       수신: ${recvData.packets_recv}, 
                       응답속도: ${recvData.rtt}`;

            setRespData((prevData) => {
                const updatedData = [
                    ...prevData,
                    { id: prevData.length + 1, content: str },
                ];
                return updatedData.length > 1000 ? updatedData.slice(-1000) : updatedData;
            });
        });
    } 

    const stopTest = async () => {
        setStartTest(false);
        
        if (sseRef.current) {
            sseRef.current.close();
            sseRef.current = null;
        }
    }

    const closeModal = () => {
        onHide();
        setRespData([]);
        setStartTest(false);

        if (sseRef.current) {
            sseRef.current.close();
            sseRef.current = null;
        }
    }

    useEffect(() => {
        return () => {
            if (sseRef.current) {
                sseRef.current.close();
                sseRef.current = null;
            }
        };
    }, []);

    // 스크롤을 항상 아래로 유지
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [respData]);

    return (
        <Modal
            open={show} 
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
        >
            <Box sx={style}>
                <div style={{
                        display: 'flex', 
                        justifyContent: 'left', 
                        alignItems: 'center',
                        backgroundColor: '#171C61', 
                        color: 'white', 
                        borderRadius: '7px 7px 0 0', 
                        height: '60px',
                    }}>
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: 500}}>
                            PING
                        </div>
                    </div>
                <div>
                    <Typography align="left" sx={{fontSize:'14px', margin:'16px', fontWeight:'bold'}}>
                        {displayName}
                        {
                            startTest ? 
                            <Button
                                variant="contained"
                                onClick={stopTest}
                                sx={{marginLeft:'5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, fontSize:'14px', padding:'4px 8px'}}
                            >
                                PING 중지
                            </Button> : 
                            <Button
                                variant="contained"
                                onClick={pingTest}
                                sx={{marginLeft:'5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, fontSize:'14px', padding:'4px 8px'}}
                            >
                                PING 시작
                            </Button>
                        }
                    </Typography>
                </div>
                <Divider />
                <div
                    ref={scrollRef} 
                    style={{height:'460px', padding:'16px', overflowY: "auto"}}
                >
                    {respData.map((item, index) => (
                        <div key={index} style={{paddingBottom:'12px'}}>
                            <Typography align="left" sx={{ fontSize: "13px",}}>
                                {item.content.replace(/\n/g, " ")}
                            </Typography>
                            <Divider/>
                        </div>
                    ))}
                </div>
                <Divider />
                <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 20px'}}>
                    <Button
                        variant="contained"
                        onClick={closeModal}
                        sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >
                        확인
                    </Button>
                </div>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            </Box>
        </Modal>
    );
};

export default PingTest;