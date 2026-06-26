import React, { useEffect, useMemo } from 'react';
import { Modal, Box, Typography, Button, Card, CardContent, FormControl, TextField, Checkbox } from '@mui/material';
import { useState } from 'react';


const ChildPGW = ({show, onHide, onRefresh, onSave, childPGWData}) => {
    //입력값
    const [ChildNm, setChildNm] = useState('');
    const [ChildIp, setChildIp] = useState('');
    const [ChildDescription, setChildDescription] = useState('');
    const [ChildMonitoring, setChildMonitoring] = useState(2);

    //입력값 유효성
    const [helperTextChildName, setHelperTextChildName] = useState('이름 입력');
    const [helperTextColorChildName, setHelperTextColorChildName] = useState('#757575');
    const [isInitial, setIsInitial] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextChildIP, setHelperTextChildIP] = useState('xxx.xxx.xxx.xxx/yy');
    const [helperTextColorChildIP, setHelperTextColorChildIP] = useState('#757575');
    const [isInitialIp, setIsInitialIp] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [passNm, setPassNm] = useState(false);
    const [passIp, setPassIp] = useState(false);


    const style = useMemo(() => ({
        width: 'auto',
        minWidth: 550,
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    useEffect(() => {
        if (isInitial) {
            setHelperTextChildName('이름 입력');
            setHelperTextColorChildName('#757575');
        } else if (ChildNm === '') {
            setHelperTextChildName('이름을 입력하세요.');
            setHelperTextColorChildName('#CE0000');
        } else {
            setHelperTextChildName('이름 입력');
            setHelperTextColorChildName('#757575');
            setPassNm(true);
        }
    }, [ChildNm, isInitial]);

    useEffect(() => {
        const IP_REGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\/([0-9]|[12][0-9]|3[0-2])$/;

        if (isInitialIp) {
            setHelperTextChildIP('xxx.xxx.xxx.xxx/yy');
            setHelperTextColorChildIP('#757575');
        } else if (ChildIp === '') {
            setHelperTextChildIP("IP를 입력해야 합니다.");
            setHelperTextColorChildIP("#CE0000");
        } else if (!IP_REGEX.test(ChildIp)) {
            if (/^[^0-9]/.test(ChildIp)) {
                setHelperTextChildIP("IP의 시작은 숫자만 입력 할 수 있습니다.");
                setHelperTextColorChildIP("#CE0000");
            } else if (/[.\/]$/.test(ChildIp)) {
                setHelperTextChildIP("IP의 끝은 숫자만 입력 할 수 있습니다.");
                setHelperTextColorChildIP("#CE0000");
            } else if (/[^0-9.\/]/.test(ChildIp)) {
                setHelperTextChildIP("숫자, '.', '/'만 입력 할 수 있습니다.");
                setHelperTextColorChildIP("#CE0000");
            } else if (ChildIp.includes('/') && parseInt(ChildIp.split('/')[1]) > 32) {
                setHelperTextChildIP("prefix가 32보다 큽니다.");
                setHelperTextColorChildIP("#CE0000");
            } else {
                setHelperTextChildIP("형식(IP/Prefix)이 맞지 않습니다.");
                setHelperTextColorChildIP("#CE0000");
            }
        } else {
            setHelperTextChildIP("입력: xxx.xxx.xxx.xxx/xx");
            setHelperTextColorChildIP("#757575");
            setPassIp(true);
        }
    }, [ChildIp, isInitialIp]);
        


    const handleChange = (event) => {
        const { id, checked, value } = event.target;
        if (id === 'childnm') {
            setChildNm(value);
            setIsInitial(false); // 입력이 시작되면 초기 상태를 false로 설정
        } else if (id === 'childip') {
            setChildIp(value);
            setIsInitialIp(false); // 입력이 시작되면 초기 상태를 false로 설정
        } else if (id === 'description') {
            setChildDescription(value);
        } else if (id === 'childMonitoring') {
            // 체크박스의 경우 `checked` 속성을 확인하여 값을 할당
            setChildMonitoring(checked ? 1 : 2);
        }
    };

    const handleCancleButton = () => {
        setChildNm('');
        setChildIp('');
        setChildDescription('');
        setChildMonitoring(2);
        setIsInitial(true); // 초기 상태로 설정
        setIsInitialIp(true); // 초기 상태로 설정

        setHelperTextChildName('이름 입력');
        setHelperTextColorChildName('#757575');

        setHelperTextChildIP('xxx.xxx.xxx.xxx/yy');
        setHelperTextColorChildIP('#757575');

        onHide();

        if (onRefresh) {
            onRefresh();
        } else {
            console.error('onRefresh is not a function');
        }
    }

    function calculateSubnetMask(prefix) {
        const mask = (0xFFFFFFFF << (32 - prefix)) >>> 0; // 비트 연산을 통해 마스크 계산
        const octet1 = (mask >>> 24) & 0xFF;
        const octet2 = (mask >>> 16) & 0xFF;
        const octet3 = (mask >>> 8) & 0xFF;
        const octet4 = mask & 0xFF;
        return `${octet1}.${octet2}.${octet3}.${octet4}`;
    }


    const handleButtonNEWChildPGW = () => {
        const [ipAddress, prefix] = ChildIp.split('/'); // IP 주소와 접두사 분리

        const newChildData = {
            name: ChildNm,
            ip_address_string: ipAddress, // IP 주소
            ip_prefix_str: ChildIp, // 원본 형식 유지
            prefix: prefix, // 접두사
            child_ip_netmask: calculateSubnetMask(parseInt(prefix)), // 접두사에 따른 서브넷 마스크 계산
            description: ChildDescription,
            monitoring: ChildMonitoring,
            child_network_index: childPGWData.length + 1
        };
        
        onSave(newChildData); // onSave 콜백을 호출하여 데이터 전달

        setChildNm('');
        setChildIp('');
        setChildDescription('');
        setChildMonitoring(2);

        onHide();

        if (onRefresh) {
            onRefresh();
        } else {
            console.error('onRefresh is not a function');
        }
    }
    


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
                        <div style={{margin:'10px', marginLeft:'15px', fontSize:'17px', fontWeight:'500'}}>PGW 연동 Device IP 추가</div>
                    </div>
                    <div style={{padding:20, paddingBottom:10}}>
                        <Card sx={{maxWidth: 500}}>
                            <CardContent>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                <div style={{minWidth:'100px',paddingBottom:'5px', fontSize:'15px'}}>이름</div>
                                <FormControl sx={{ minWidth: '300px', minHeight: '40px', display: 'flex', alignItems: 'flex-start' }}>
                                    <TextField
                                        id="childnm"
                                        autoComplete="current-password"
                                        variant="standard"
                                        value={ChildNm}
                                        onChange={handleChange}
                                        helperText={helperTextChildName}
                                        FormHelperTextProps={{ style: { color: helperTextColorChildName } }}
                                        sx={{
                                            '& .MuiInput-input': {
                                                padding: '0px 5px', // 패딩 조정
                                                fontSize: '13px',
                                                height: '40px', // 입력 필드의 높이 직접 지정
                                                marginTop: '-8px', // 입력 필드 상단 마진 조정
                                                width: '280px'
                                            },
                                            '& .MuiInput-root': {
                                                marginTop: '0px' // 라벨과 입력 필드 사이의 마진 제거
                                            },
                                            '& .MuiInputLabel-root': {
                                                transform: 'translate(0, 1.5px) scale(1)' // 라벨 위치 조정
                                            }
                                        }}
                                    />
                                </FormControl>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                <div style={{minWidth:'100px',paddingBottom:'5px', fontSize:'15px'}}>IP</div>
                                <FormControl sx={{ minWidth: '300px', minHeight: '40px', display: 'flex', alignItems: 'flex-start' }}>
                                    <TextField
                                        id="childip"
                                        autoComplete="current-password"
                                        variant="standard"
                                        value={ChildIp}
                                        onChange={handleChange}
                                        helperText={helperTextChildIP}
                                        FormHelperTextProps={{ style: { color: helperTextColorChildIP } }}
                                        sx={{
                                            '& .MuiInput-input': {
                                                padding: '0px 5px', // 패딩 조정
                                                fontSize: '13px',
                                                height: '40px', // 입력 필드의 높이 직접 지정
                                                marginTop: '-8px', // 입력 필드 상단 마진 조정
                                                width: '280px'
                                            },
                                            '& .MuiInput-root': {
                                                marginTop: '0px' // 라벨과 입력 필드 사이의 마진 제거
                                            },
                                            '& .MuiInputLabel-root': {
                                                transform: 'translate(0, 1.5px) scale(1)' // 라벨 위치 조정
                                            }
                                        }}
                                    />
                                </FormControl>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                <div style={{minWidth:'100px',paddingBottom:'5px', fontSize:'15px'}}>Description</div>
                                <FormControl sx={{ minWidth: '300px', minHeight: '40px', display: 'flex', alignItems: 'flex-start' }}>
                                    <TextField
                                        id="description"
                                        variant="standard"
                                        value={ChildDescription}
                                        onChange={handleChange}
                                        sx={{
                                            '& .MuiInput-input': {
                                                padding: '0px 5px', // 패딩 조정
                                                fontSize: '13px',
                                                height: '40px', // 입력 필드의 높이 직접 지정
                                                marginTop: '-8px', // 입력 필드 상단 마진 조정
                                                width: '280px'
                                            },
                                            '& .MuiInput-root': {
                                                marginTop: '0px' // 라벨과 입력 필드 사이의 마진 제거
                                            },
                                            '& .MuiInputLabel-root': {
                                                transform: 'translate(0, 1.5px) scale(1)' // 라벨 위치 조정
                                            }
                                        }}
                                    />
                                </FormControl>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 0px 10px'}}>
                                <div style={{minWidth:'100px', fontSize:'15px'}}>Monitoring</div>
                                <FormControl sx={{ minWidth: '300px', minHeight: '40px', display: 'flex', alignItems: 'flex-start' }}>
                                    <Checkbox
                                        id="childMonitoring"
                                        checked={ChildMonitoring === 1}
                                        onChange={handleChange} // 수정된 handleChange 함수 사용
                                        sx={{
                                            '& .MuiSvgIcon-root': {
                                                fontSize: '2em', // 체크박스 아이콘 크기 조정
                                            }
                                        }}
                                    />
                                </FormControl>
                            </Typography>
                            </CardContent>
                            <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                                <Button
                                    variant="contained"
                                    onClick={handleButtonNEWChildPGW}
                                    disabled={!(passIp && passNm)}
                                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                >
                                    확인
                                </Button>
                                <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                                
                            </div>
                        </Card>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default ChildPGW;