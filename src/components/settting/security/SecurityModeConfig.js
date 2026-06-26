import { Button, Card, CardContent, MenuItem, TextField, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { api } from '../../../api/Axios';
import { getEncyptMode } from './Options';
import { getAllowSetting } from '../../../service/Service';
import AesMode from '../security/aes/AesMode';
import IpsecIkeMode from '../security/mode/IpsecIkeMode';
import IpsecMode from '../security/mode/IpsecMode';
import SpnMode from '../security/mode/SpnMode';

const API_URL = '/api/v1/spn_crypto/encryption_mode';

const encryption_mode = [
    { label: 'SPN', value: '0' },
    { label: 'AES(fftun)', value: '1' },
    { label: 'IPSEC', value: '2'},
    { label: 'IPSEC-with-IKE', value: '3' },
]

const SecurityModeConfig = () => {
    const [ModeValue, setModeValue] = useState('0');

    const [userPerm, setUserPerm] = useState(false);

    const handleModelChange = (event) => {
        setModeValue(event.target.value);
    };

    const getEncryptionMode = async () => {
        try {
            const response = await api.get(API_URL);
            console.log(response.data);

            let recvData = response.data['encryption_mode'];
            setModeValue(getEncyptMode(recvData)); // 수정된 부분
        } catch (error) {
            console.error(error);
        }
    }

    const buildData = () => {
        return {
            encryption_mode: ModeValue,
        };
    };

    // 선택된 모드에 따라 렌더링할 컴포넌트 반환
    const renderModeComponent = () => {
        switch (ModeValue) {
            case '0':
                return <SpnMode />;
            case '1':
                return <AesMode />;
            case '2':
                return <IpsecMode />;
            case '3':
                return <IpsecIkeMode />;
            default:
                return null;
        }
    };

    const applyEncryptMode = async () => {
        const sendData = buildData();
        console.log("Sending data:", sendData);

        try {
            const response = await api.put(API_URL, sendData);
            if (response.data) {
                console.log("Response data:", response.data);
            } else {
                throw new Error('Failed to obtain data');
            }
        } catch (error) {
            console.error('Error during API call:', error);
        }
    };

    useEffect(() => {
        getEncryptionMode(); // 컴포넌트가 처음 마운트될 때만 실행
    }, []); // 빈 배열을 사용하여 한 번만 실행되도록 설정

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    return (
        <div style={{padding:'10px', height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxSizing: 'border-box'}}>
            <Card sx={{borderRadius:'10px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden'}}>
                <CardContent sx={{ display:'flex', justifyContent:'left', alignItems:'center', borderTopLeftRadius: '5px', // 상단 왼쪽 둥근 모서리
                    borderTopRightRadius: '5px', backgroundColor:'#171C61', color:'white', overflow:'auto', padding:'10px'}}>
                    <div style={{margin:'15px 0px', fontSize:'25px', fontWeight:'bold', whiteSpace:'nowrap'}}> Data Security Mode</div>
                    <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px',
                        width:'50%', marginLeft : '10%'
                    }}>
                        <div style={{width:'100%'}}>
                            <TextField
                                id='modeValue'
                                select
                                variant="outlined"
                                size="small"
                                style={{width:'100%'}}
                                value={ModeValue || ''} 
                                onChange={handleModelChange}
                                helperText="본 설정은 전체 P-GW 에 적용됩니다(일부 적용 불가)"
                                disabled={userPerm===false}
                                InputProps={{
                                    sx: {
                                        '& .MuiOutlinedInput-input': {
                                            padding: '10px 14px 10px',
                                            color: 'rgba(0, 0, 0, 0.87)', // 기본 텍스트 색상
                                            fontSize: '16px',
                                        },
                                        '&.Mui-disabled .MuiOutlinedInput-input': {
                                            color: 'rgba(0, 0, 0, 0.87)', // 기본 텍스트 색상 유지
                                            WebkitTextFillColor: 'rgba(0, 0, 0, 0.87)', // 사파리에서 텍스트 색상을 유지하기 위해 추가
                                        },
                                        '& fieldset': {
                                            borderColor: userPerm ? '#bdbdbd' : '#bdbdbd', // userPerm에 따라 보더 스타일 적용
                                            borderStyle: userPerm ? 'solid' : 'dashed', // userPerm에 따라 보더 스타일 적용
                                        },
                                    },
                                }}
                                sx={{
                                    borderRadius: '5px',
                                    '& .MuiInputBase-input': {
                                        fontSize: '18px',
                                        padding: '10px 32px 5px 14px',
                                        backgroundColor: 'white',
                                    },
                                    '& .MuiMenuItem-root': {
                                        fontSize: '18px',
                                    },
                                    '& .MuiFormHelperText-root': {
                                        fontSize: '12px',
                                        color: 'white',
                                        whiteSpace: 'nowrap', // 추가된 부분
                                    },
                                }}
                            >
                            {encryption_mode.map(option => (
                                <MenuItem key={option.value} value={option.value} disabled={option.disable}>
                                    {option.label}
                                </MenuItem>
                            ))}
                            </TextField>
                        </div>
                    </Typography>
                    {
                        userPerm ? (
                            <div style={{width:'auto', marginLeft:'10px', marginBottom:'25px'}}>
                                <Button
                                    variant="contained"
                                    sx={{
                                        margin: '0px 5px',
                                        background:'white',
                                        color:'#171C61',
                                        fontWeight:600,
                                        fontSize:'14px',
                                        '&:hover': { backgroundColor: '#EAEAF0'},
                                        width: '80px', // 원하는 너비로 설정
                                        height: '40px', // 원하는 높이로 설정
                                    }}
                                    onClick={applyEncryptMode}
                                >
                                    APPLY
                                </Button>
                            </div>
                        ) : (null)
                    }
                </CardContent>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                    {renderModeComponent()}
                </div>
            </Card>
        </div>
    );
};

export default SecurityModeConfig;