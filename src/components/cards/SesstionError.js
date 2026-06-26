import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider } from '@mui/material';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import * as Services from '../../service/Service';
import { api } from '../../api/Axios';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';


const SesstionError = ({show, onHide, errorMessage, warningError }) => {
    const [userID, setUserID] = useState(''); // 사용자 이름
    const [errorMsg, setErrorMsg] = useState([]);

    const navigate = useNavigate(); // 페이지 이동을 위한 useNavigate 훅

    const setMsgList = (Msg) => {
        const strList = [];
        // Msg를 안전하게 문자열로 변환
        let msgStr = '';
        if (typeof Msg === 'string') {
            msgStr = Msg;
        } else if (Msg && typeof Msg === 'object') {
            msgStr = Msg.message || JSON.stringify(Msg);
        } else if (Msg != null) {
            msgStr = String(Msg);
        }

        if (msgStr === "Failed to Get Admin ID") {
            strList.push("세션이 유효하지 않습니다.");
            strList.push("로그아웃을 진행합니다.");
        } else if (msgStr === "Failed to create DB Backup File") {
            strList.push("백업에 실패했습니다.");
        } else if (msgStr === "System reboot") {
            strList.push("Controller가 재시작 되었습니다.");
            strList.push("로그아웃을 진행합니다.");
        } else if (msgStr === "db reset") {
            strList.push("DB 초기화가 완료되었습니다.");
            strList.push("로그아웃을 진행합니다.");
        } else if (msgStr !== "") {
            msgStr.split('\n').forEach(line => strList.push(line));
        } else {
            strList.push("알 수 없는 오류가 발생했습니다.");
            strList.push("실행을 중단합니다.");
        }
        setErrorMsg(strList);
    }

    const handleSubmit = async () => {
        if (errorMessage === "Failed to Get Admin ID" || errorMessage === "System reboot" || errorMessage === "db reset") {
            handleLogout();
        } else {
            onHide();
        }
    }

    const handleLogout = () => {
        const id = userID;
        api.post(`/api/v1/auth/logout/${String(id)}`)
        .then((response) => {
            if (response.data) {
            console.log(response.data);
            sessionStorage.clear(); // 로컬 스토리지 클리어
            // 로그아웃 후 리다이렉트 등의 추가 동작 필요 시 여기에 추가
            navigate('/login');
            }
        })
        .catch((error) => {
            console.log(error);
            sessionStorage.clear(); // 실패 시에도 로컬 스토리지 클리어
            // 오류 처리 또는 리다이렉트 등의 추가 동작 필요 시 여기에 추가
            navigate('/login');
        });
    }

    useEffect(() => {
        const userInfo = Services.getUserInfo();

        if (userInfo) {
            setUserID(Services.getUserId());
        }
    }, []);

    useEffect(() => {
        if (show) {
            setMsgList(errorMessage);
        }
    }
    , [show, errorMessage, warningError]);
    

    return (
        <Dialog
            open={show}
            onClose={onHide}
            aria-labelledby="draggable-dialog-title"
            PaperProps={{
                sx: {
                  width: 'auto', // 원하는 너비로 설정
                  minWidth: '500px', // 최소 너비 설정
                  maxWidth: 'none', // 기본 maxWidth 제한을 해제
                  height: 'auto', // 원하는 높이로 설정
                },
            }}
        >
            <DialogTitle sx={{ backgroundColor: warningError ? '#C10015' : '#171C61', color: 'white', fontSize:'17px', fontWeight:'bold', padding:'4px 16px !important'}}>
                <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                    {
                        warningError ? (
                            <>
                                <WarningIcon /> &nbsp;&nbsp;에러
                            </>
                        ) : (
                            <>
                                <ErrorIcon /> &nbsp;&nbsp;안내
                            </>
                            
                        )
                    }  
                </div>
            </DialogTitle>
            <DialogContent sx={{padding:'16px', paddingBottom:'0px !important'}}>
                {errorMsg.map((msg, index) => (
                    <div key={index} style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', padding: '8px 0px' }}>
                        <div style={{fontWeight:'bold'}}>#&nbsp;&nbsp;</div>
                        <div style={{ color: warningError ? '#C10015' : '#171C61', fontSize: '14px', fontWeight: 'bold', padding: '0px 8px' }}>
                            {msg}
                        </div>
                    </div>
                ))}
            </DialogContent>
            <Divider />
            <DialogActions sx={{
                    display: 'flex',            // Flexbox 사용
                    justifyContent: 'right',   // 가로 가운데 정렬
                    alignItems: 'center',        // 세로 가운데 정렬
                    padding: '10px !important',        // 내부 padding
                    paddingTop: '10px !important',        // 내부 padding
                }}>
                    <Button
                        onClick={handleSubmit}
                        color="primary"
                        variant="contained"
                        sx={{backgroundColor: warningError ? '#C10015' : '#171C61', 
                            '&:hover': { backgroundColor: errorMessage === "Failed to Get Admin ID" ? '#D24343' : '#383C77'}}}
                    >
                        확인
                    </Button>
            </DialogActions>
        </Dialog>
    );
};

export default SesstionError;