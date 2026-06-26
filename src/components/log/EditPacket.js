import React, { useMemo } from 'react';
import { Modal, Box, styled, Typography, Button, Card, CardContent, TextField} from '@mui/material';
import AddBoxIcon from '@mui/icons-material/AddBox';
import Switch from '@mui/material/Switch';
import { alpha } from '@mui/material/styles';
import { api } from '../../api/Axios';
import { useEffect } from 'react';
import { useState } from 'react';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';

const API_LOG_EXCEPT_URL = '/api/v1/history/security_log/filter_info';

const EditPacket = ({show, onHide, onRefresh, onError }) => {
    const [pkt, setPkt] = useState(0);
    const [port, setPort] = useState('');
    const [isPacketSwitch, setIsPacketSwitch] = useState(false);
    const [portValue, setPortValue] = useState('');
    const [isPortValid, setIsPortValid] = useState(false);
    const [helperTextPort, setHelperTextPort] = useState('0 ~ 65535 사이의 숫자');
    const [helperTextColorPort, setHelperTextColorPort] = useState('#757575');

    const label = { inputProps: { 'aria-label': 'Color switch demo' } };

    const DarkBlueSwitch = styled(Switch)(({ theme }) => ({
        '& .MuiSwitch-switchBase.Mui-checked': {
          color: '#383C77',
          '&:hover': {
            backgroundColor: alpha('#383C77', theme.palette.action.hoverOpacity),
          },
        },
        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
          backgroundColor: '#383C77',
        },
    }));

    // 스위치 상태 변경을 처리하는 함수
    const handlePacketSwitchChange = (event) => {
        setIsPacketSwitch(event.target.checked);
    };

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: 420,
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    useEffect(() => {
        if (pkt === 1) {
            setIsPacketSwitch(true);
        } else {
            setIsPacketSwitch(false);
        }
    }, [pkt]);

    const handlePortChange = (event) => {
        const { id, value } = event.target;

        if ( id === 'port') {
            setPortValue(value);
        } 
    };

    const handleAddPort = () => {
        if (!isPortValid) return;
    
        if (portValue && !port.includes(portValue)) {
            setPort((prevPorts) => [...prevPorts, portValue].sort((a, b) => a - b)); // 기존 배열에 새 값을 추가하고 정렬
            setPortValue(''); // 입력 필드 초기화
        }
    };
    
    // 칩(Chip) 삭제 핸들러
    const handleDelete = (portToDelete) => {
        setPort((prevPorts) => prevPorts.filter((port) => port !== portToDelete));
    };

    const clearForm = () => {
        onLogExceptData();

        setPortValue('');
        setIsPortValid(false);
        setHelperTextPort('0 ~ 65535 사이의 숫자');
        setHelperTextColorPort('#757575');
    }

    const handleCancleButton = () => {
        clearForm();
  
        onHide();

        if (onRefresh) {
            onRefresh();
        }
    }

    useEffect(() => {
        if (show){
            onLogExceptData();
        }
    }, [show]);

    useEffect(() => {
        const portNumber = parseInt(portValue, 10);
    
        // 포트 값에 숫자가 아닌 문자가 포함되어 있는지 확인
        if (/[^0-9]/.test(portValue)) {
            setIsPortValid(false);
            setHelperTextPort('숫자만 입력 할 수 있습니다.');
            setHelperTextColorPort('#CE0000'); // 붉은색으로 표시
        }
        // 포트 값이 0 ~ 65535 사이인지 확인
        else if (portValue === '' || (portNumber >= 0 && portNumber <= 65535)) {
            if (port.includes(portValue)) {
                setIsPortValid(false);
                setHelperTextPort('이미 등록된 포트 입니다.');
                setHelperTextColorPort('#CE0000'); // 붉은색으로 표시
            } else {
                setIsPortValid(true);
                setHelperTextPort('0 ~ 65535 사이의 숫자');
                setHelperTextColorPort('#757575');
            }
        } else {
            setIsPortValid(false);
            setHelperTextPort('포트 범위는 0~65535 입니다.');
            setHelperTextColorPort('#CE0000'); // 붉은색으로 표시
        }
    }, [portValue, port]);

    const onLogExceptData = async () => {
        try {
            const response = await api.get(API_LOG_EXCEPT_URL);
            if (response.data) {
                console.log(response.data);
                var recvData = response.data['message'];
                buildShowLogExceptData(recvData);
              } else {
                throw new Error('failed to obtain data');
              }
        } catch (error) {
            if (error.response && error.response.data) {
                console.log('Error response data:', error.response.data);
                onError(error.response.data); // 상위 컴포넌트에서 SesstionError 모달 열기
            }
        }
    }

    const buildShowLogExceptData = (recvData) => {
        setPkt(recvData.show_multicast);
        setPort(recvData.port_list_array); // 배열을 그대로 설정
    };


    const handleButtonEditPacket = async () => {
        const sendData = {
            show_multicast: isPacketSwitch ? 1 : 2, // isPacketSwitch 상태를 이용
            port_list_array: port, // port 배열을 이용
        };
    
        console.log(sendData);
        try {
            const response = await api.put(API_LOG_EXCEPT_URL, sendData);
            if (response.data) {
                console.log(response.data);
            } else {
                throw new Error('failed to obtain data');
            }
        } catch (error) {
            // 에러 응답 데이터 출력
            if (error.response && error.response.data) {
                console.log('Error response data:', error.response.data);
                onError(error.response.data); // 상위 컴포넌트에서 SesstionError 모달 열기
            }
        }

        clearForm();

        onHide();

        if (onRefresh) {
            onRefresh();
        }
    };

    return (
        <Modal
            open={show}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center', // Flexbox를 사용하여 중앙 정렬
            }}
        >
            <Box sx={style}>
                <div style={{
                    display: 'flex', 
                    flexDirection: 'column', // 자식 요소를 세로로 정렬
                    height: '100%', // 박스 내부 높이를 100%로 설정하여 모든 내용을 감싸도록 조정
                    borderRadius: '7px'
                }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'left',
                        alignItems: 'center',
                        backgroundColor: '#171C61',
                        color: 'white',
                        borderRadius: '7px 7px 0 0',
                        height: '60px',
                    }}>
                        <div style={{ margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: '500' }}>
                            로그 조회 제외 설정
                        </div>
                    </div>
                    <div style={{ padding: 20, overflowY: 'auto' }}>
                        <Card sx={{ maxWidth: 800 }}>
                            <CardContent sx={{padding:0}}>
                                <Typography component='div' style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', fontSize: '14px', padding: '0px 10px' }}>
                                    <div style={{ minWidth: '120px', height: '15px', padding: '5px 0px 30px 0px', fontSize: '14px' }}>제외 패킷</div>
                                    <div style={{ width: 'auto', height: '60px' }}>
                                        <DarkBlueSwitch
                                            {...label}
                                            size="medium"
                                            checked={isPacketSwitch} // 스위치 상태를 checked 속성에 바인딩
                                            onChange={handlePacketSwitchChange} // 상태 변경 함수를 onChange 이벤트에 바인딩
                                            sx={{ marginLeft: '-10px' }} // 스위치를 왼쪽으로 이동
                                        />
                                    </div>
                                </Typography>
                                <Typography  component="div" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'left', fontSize: '14px', padding: '0px 10px 0px 10px',
                                    marginBottom:'30px'
                                 }}>
                                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                        <div style={{ width: '120px', height: '20px', fontSize: '14px' }}>제외 포트</div>
                                        <div>
                                            <div style={{ width: '100%', display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                <TextField id="port" variant="standard"
                                                    value={portValue}
                                                    onChange={handlePortChange}
                                                    helperText={helperTextPort}
                                                    FormHelperTextProps={{ style: { color: helperTextColorPort } }}
                                                    sx={{
                                                        width: '200px',
                                                        '& .MuiInput-input'
                                                        : {
                                                            padding: '5px',
                                                            fontSize: '15px',
                                                        },
                                                        '& .MuiInput-underline:before': { // 밑줄의 기본 상태
                                                            borderBottom: '0.5px solid #757575', // 더 얇은 밑줄로 조절
                                                        }
                                                    }}
                                                />
                                                <AddBoxIcon
                                                    sx={{
                                                        color: isPortValid ? '#3F51B5' : '#7885CB', marginLeft: '10px', fontSize: '30px',
                                                        cursor: isPortValid ? 'pointer' : 'default',
                                                        '&:hover': { color: isPortValid ? '#5A69BE' : '#e0e0e0' }
                                                    }}
                                                    disabled={!isPortValid}
                                                    onClick={handleAddPort}
                                                />
                                            </div>

                                            <Stack
                                                direction="row"
                                                spacing={0}
                                                sx={{
                                                    flexWrap: 'wrap', // 여기에 flex-wrap 스타일 추가
                                                    gap: '8px', // 간격을 8px로 조정
                                                    marginTop: '10px', // 간격 추가
                                                    justifyContent: 'flex-start', // 줄이 바뀔 때 왼쪽 정렬 유지
                                                }}
                                            >
                                                {Array.isArray(port) && port.map((port, index) => (
                                                    port && (
                                                        <Chip
                                                            key={index}
                                                            label={port}
                                                            onDelete={() => handleDelete(port)}
                                                            sx={{ height: '25px', margin: '2px', marginLeft:'0px'}} // 오른쪽 여백 추가
                                                        />
                                                    )
                                                ))}
                                            </Stack>
                                        </div>
                                    </div>
                                </Typography>
                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonEditPacket}
                                        //disabled={!(passNm && passSGW && passServer && passClient)}
                                        sx={{ backgroundColor: '#171C61', '&:hover': { backgroundColor: '#383C77' } }}
                                    >
                                        확인
                                    </Button>
                                    <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft: '20px',  color: 'inherit', backgroundColor: '#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8' } }}>취소</Button>
                                    
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default EditPacket;