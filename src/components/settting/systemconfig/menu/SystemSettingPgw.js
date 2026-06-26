import { alpha, Box, FormControl, Slider, styled, Switch, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import ButtonBase from '@mui/material/ButtonBase';
import React, { useEffect, useState } from 'react';

const HoverableDiv = styled(ButtonBase, {
    shouldForwardProp: (prop) => prop !== 'isSliderActive',
        })(({ theme, isSliderActive }) => ({
        width: '100%',
        height: 'auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 16px',
        cursor: 'pointer',
        transition: 'background-color 0.3s ease',
        backgroundColor: 'white',
        borderRadius: '4px',
        ...(isSliderActive ? {} : {
      '&:hover': {
            backgroundColor: '#E8E8E8',
            '& .inner-div': {
                backgroundColor: '#aaaaaa',
            },
        },
        '&:active': {
            backgroundColor: '#D1D1D1',
        },
    })
}));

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

const DarkBlueSwitch2 = styled(Switch)(({ theme }) => ({
    '& .MuiSwitch-switchBase.Mui-checked': {
        color: '#9C27B0',
        '&:hover': {
        backgroundColor: alpha('#9C27B0', theme.palette.action.hoverOpacity),
        },
    },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
        backgroundColor: '#9C27B0',
    },
}));


const SystemSettingPgw = ({ deviceInfo, setSystemInfo, userPerm, adminPerm }) => {
    const [isSliderActive, setIsSliderActive] = useState(false);
    const [lastEditedDekField, setLastEditedDekField] = useState('');
    const [helperTextDekExpirePeriod, setHelperTextDekExpirePeriod] = useState(' ');
    const [helperTextColorDekExpirePeriod, setHelperTextColorDekExpirePeriod] = useState('');
    const [helperTextDekRefreshMargin, setHelperTextDekRefreshMargin] = useState(' ');
    const [helperTextColorDekRefreshMargin, setHelperTextColorDekRefreshMargin] = useState('');

    const handleInputChange = (event) => {
        const { id, value } = event.target;

        if (id === 'saveStateFilePath') {
            setSystemInfo((prevState) => ({
                ...prevState,
                device: {
                    ...prevState.device,
                    saveStateFilePath: value,
                },
            }));
        } else if (id === 'dekExpirePeriod') {
            setSystemInfo((prevState) => ({
                ...prevState,
                device: {
                    ...prevState.device,
                    dekExpirePeriod: value,
                },
            }));
            setLastEditedDekField('dekExpirePeriod');
        } else if (id === 'dekRefreshMargin') {
            setSystemInfo((prevState) => ({
                ...prevState,
                device: {
                    ...prevState.device,
                    dekRefreshMargin: value,
                },
            }));
            setLastEditedDekField('dekRefreshMargin');
        } 
    };

    const handleSliderMouseDown = () => {
        setIsSliderActive(true);
    };
    
      const handleSliderMouseUp = () => {
        setIsSliderActive(false);
    };

    const handleSliderMouseLeave = () => {
        setIsSliderActive(false);
    };

    const handleKeepAliveCountPgwChange = (event, newValue) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            device: {
                ...prevState.device,
                keepAliveNum: newValue,
            },
        }));
    };

    const handleKeepAliveIntervalPgwChange = (event, newValue) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            device: {
                ...prevState.device,
                keepAliveInterval: newValue,
            },
        }));
    };

    const handleMonitorTunnelNumChange = (event, newValue) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            device: {
                ...prevState.device,
                monitorTunnelNum: newValue,
            },
        }));
    };

    const handleMonitorTunnelIntervalChange = (event, newValue) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            device: {
                ...prevState.device,
                monitorTunnelInterval: newValue,
            },
        }));
    };

    const handleMonitorChildDeviceIntervalChange = (event, newValue) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            device: {
                ...prevState.device,
                monitorChildDeviceInterval: newValue,
            },
        }));
    };

    const handleSaveStateFileIntervalChange = (event, newValue) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            device: {
                ...prevState.device,
                saveStateFileInterval: newValue,
            },
        }));
    };

    const handleClickUseStateFile = (event) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            device: {
                ...prevState.device,
                useStateFile: !prevState.device.useStateFile,
            },
        }));
    };

    const handleClickMonitorChildDevice = (event) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            device: {
                ...prevState.device,
                monitorChildDevice: !prevState.device.monitorChildDevice,
            },
        }));
    };

    const handleUseStateFileSwitchChange = (event) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            device: {
                ...prevState.device,
                useStateFile: event.target.checked,
            },
        }));
    };

    const handleMonitorChildDeviceSwitchChange = (event) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            device: {
                ...prevState.device,
                monitorChildDevice: event.target.checked,
            },
        }));
    };

    const isValidDekExpirePeriod = (period) => {
        const periodNum = Number(period);
        const refreshMarginNum = Number(deviceInfo.dekRefreshMargin);
        
        if (periodNum < 1 || periodNum > 172800) {
            return 0;
        } else if (deviceInfo.dekRefreshMargin !== '' && deviceInfo.dekRefreshMargin !== undefined && deviceInfo.dekRefreshMargin !== null && refreshMarginNum > periodNum) {
            return 1;
        } else {
            return 2;
        }
    }

    const isValidDekRefreshMargin = (margin) => {
        const marginNum = Number(margin);
        const expirePeriodNum = Number(deviceInfo.dekExpirePeriod);

        if (marginNum < 1 || marginNum > 30) {
            return 0;
        } else if (deviceInfo.dekExpirePeriod !== '' && deviceInfo.dekExpirePeriod !== undefined && deviceInfo.dekExpirePeriod !== null && marginNum > expirePeriodNum) {
            return 1;
        } else {
            return 2;
        }
    }

    const handleLocatorChange = (event, newValue) => {
        if (newValue !== null) {
            setSystemInfo((prevState) => ({
                ...prevState,
                device: {
                    ...prevState.device,
                    iotLocator: newValue,
                },
            }));
        }
    }

    useEffect(() => {
        if (deviceInfo.dekExpirePeriod !== undefined && deviceInfo.dekExpirePeriod !== null && deviceInfo.dekExpirePeriod !== '') {
            const validationResult = isValidDekExpirePeriod(deviceInfo.dekExpirePeriod);
            
            if (validationResult === 0) {
                setHelperTextDekExpirePeriod('1~172800 사이의 값을 입력하세요.');
                setHelperTextColorDekExpirePeriod('#CE0000');
            } else if (validationResult === 1 && lastEditedDekField === 'dekExpirePeriod') {
                setHelperTextDekExpirePeriod('유효 시간은 재분배 시간보다 작을 수 없습니다.');
                setHelperTextColorDekExpirePeriod('#CE0000');
            } else {
                setHelperTextDekExpirePeriod(' ');
                setHelperTextColorDekExpirePeriod('');
            }
        } else {
            setHelperTextDekExpirePeriod('1~172800 사이의 값을 입력하세요.');
            setHelperTextColorDekExpirePeriod('#CE0000');
        }
    }, [deviceInfo.dekExpirePeriod, deviceInfo.dekRefreshMargin, lastEditedDekField]);
    
    useEffect(() => {
        if (deviceInfo.dekRefreshMargin !== undefined && deviceInfo.dekRefreshMargin !== null && deviceInfo.dekRefreshMargin !== '') {
            const validationResult = isValidDekRefreshMargin(deviceInfo.dekRefreshMargin);
            
            if (validationResult === 0) {
                setHelperTextDekRefreshMargin('1~30 사이의 값을 입력하세요.');
                setHelperTextColorDekRefreshMargin('#CE0000');
            } else if (validationResult === 1 && lastEditedDekField === 'dekRefreshMargin') {
                setHelperTextDekRefreshMargin('재분배 시작 시간은 유효 시간보다 클 수 없습니다.');
                setHelperTextColorDekRefreshMargin('#CE0000');
            } else {
                setHelperTextDekRefreshMargin(' ');
                setHelperTextColorDekRefreshMargin('');
            }
        } else {
            setHelperTextDekRefreshMargin('1~30 사이의 값을 입력하세요.');
            setHelperTextColorDekRefreshMargin('#CE0000');
        }
    }, [deviceInfo.dekExpirePeriod, deviceInfo.dekRefreshMargin, lastEditedDekField]);


    return (
        <div>
            <Typography component='div' sx={{border:'1px solid #DDDDDD'}}>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>Keep Alive 시도 횟수</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>Keep Alive 시도 횟수를 설정합니다. (ARA100-5T only)</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'400px', height:'auto', borderRadius:'4px'
                    }}>
                        <Box sx={{ width: 400, height:'auto' }} >
                            <div style={{backgroundColor:'#4CAF50', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                textAlign: 'center',
                                marginLeft: '149px',
                                height:'16px',
                            }}>count : {deviceInfo.keepAliveNum}, (1 to 10, step 1)</div>
                            <div
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                style={{marginLeft:'149px'}}
                            >
                                <Slider
                                    value={typeof deviceInfo.keepAliveNum === 'number' ? deviceInfo.keepAliveNum : 3}
                                    onChange={handleKeepAliveCountPgwChange}
                                    valueLabelDisplay="auto"
                                    step={1}
                                    marks
                                    min={1}
                                    max={10}
                                    sx={{
                                        zIndex: 3,
                                        position: 'relative',
                                        color: '#4CAF50', // 슬라이더의 기본 색상
                                        '& .MuiSlider-thumb': {
                                            backgroundColor: '#4CAF50', // 슬라이더 핸들의 색상
                                        },
                                        '& .MuiSlider-track': {
                                            backgroundColor: '#4CAF50', // 슬라이더 트랙의 색상
                                        },
                                        '& .MuiSlider-rail': {
                                            color: '#4CAF50', // 슬라이더 레일의 색상
                                        },
                                        '& .MuiSlider-valueLabel': {
                                            backgroundColor: '#4CAF50', // 슬라이더 값 레이블의 배경색
                                        },
                                    }}
                                    onMouseDown={handleSliderMouseDown}
                                    onMouseUp={handleSliderMouseUp}
                                />
                            </div>
                        </Box>
                    </div>
                </HoverableDiv>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>Keep Alive 간격</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>Keep Alive 간격을 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'400px', height:'auto', borderRadius:'4px'
                    }}>
                        <Box sx={{ width: 400, height:'auto'}} >
                            <div style={{backgroundColor:'#4CAF50', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginLeft: '149px',
                                height:'16px',
                                textAlign: 'center'}}>period : {deviceInfo.keepAliveInterval} second, (5 to 300, step 5sec)</div>
                            <div
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                            >
                                <Slider 
                                    value={typeof deviceInfo.keepAliveInterval === 'number' ? deviceInfo.keepAliveInterval : 10}
                                    onChange={handleKeepAliveIntervalPgwChange}
                                    valueLabelDisplay="auto"
                                    step={5}
                                    marks
                                    min={5}
                                    max={300}
                                    sx={{
                                        zIndex: 3,
                                        position: 'relative',
                                        color: '#4CAF50', // 슬라이더의 기본 색상
                                        '& .MuiSlider-thumb': {
                                            backgroundColor: '#4CAF50', // 슬라이더 핸들의 색상
                                        },
                                        '& .MuiSlider-track': {
                                            backgroundColor: '#4CAF50', // 슬라이더 트랙의 색상
                                        },
                                        '& .MuiSlider-rail': {
                                            color: '#4CAF50', // 슬라이더 레일의 색상
                                        },
                                        '& .MuiSlider-valueLabel': {
                                            backgroundColor: '#4CAF50', // 슬라이더 값 레이블의 배경색
                                        },
                                    }}
                                    onMouseDown={handleSliderMouseDown}
                                    onMouseUp={handleSliderMouseUp}
                                />
                            </div>    
                        </Box>
                    </div>
                </HoverableDiv>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>터널 상태 감시(BU) 시도 횟수</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>터널 상태 감시 시도 횟수를 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'400px', height:'auto', borderRadius:'4px'
                    }}>
                        <Box sx={{ width: 400, height:'auto' }} >
                            <div style={{backgroundColor:'#2196F3', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                textAlign: 'center',
                                marginLeft: '149px',
                                height:'16px',
                            }}>count : {deviceInfo.monitorTunnelNum}, (1 to 10, step 1)</div>
                            <div
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                style={{marginLeft:'149px'}}
                            >
                                <Slider
                                    value={typeof deviceInfo.monitorTunnelNum === 'number' ? deviceInfo.monitorTunnelNum : 3}
                                    onChange={handleMonitorTunnelNumChange}
                                    valueLabelDisplay="auto"
                                    step={1}
                                    marks
                                    min={1}
                                    max={10}
                                    sx={{
                                        zIndex: 3,
                                        position: 'relative',
                                        color: '#2196F3', // 슬라이더의 기본 색상
                                        '& .MuiSlider-thumb': {
                                            backgroundColor: '#2196F3', // 슬라이더 핸들의 색상
                                        },
                                        '& .MuiSlider-track': {
                                            backgroundColor: '#2196F3', // 슬라이더 트랙의 색상
                                        },
                                        '& .MuiSlider-rail': {
                                            color: '#2196F3', // 슬라이더 레일의 색상
                                        },
                                        '& .MuiSlider-valueLabel': {
                                            backgroundColor: '#2196F3', // 슬라이더 값 레이블의 배경색
                                        },
                                    }}
                                    onMouseDown={handleSliderMouseDown}
                                    onMouseUp={handleSliderMouseUp}
                                />
                            </div>
                        </Box>
                    </div>
                </HoverableDiv>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>터널 상태 감시(BU) 간격</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>터널 상태 감시 간격을 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'400px', height:'auto', borderRadius:'4px'
                    }}>
                        <Box sx={{ width: 400, height:'auto'}} >
                            <div style={{backgroundColor:'#2196F3', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginLeft: '149px',
                                height:'16px',
                                textAlign: 'center'}}>period : {deviceInfo.monitorTunnelInterval} second, (5 to 300, step 5sec)</div>
                            <div
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                            >
                                <Slider 
                                    value={typeof deviceInfo.monitorTunnelInterval === 'number' ? deviceInfo.monitorTunnelInterval : 10}
                                    onChange={handleMonitorTunnelIntervalChange}
                                    valueLabelDisplay="auto"
                                    step={5}
                                    marks
                                    min={5}
                                    max={300}
                                    sx={{
                                        zIndex: 3,
                                        position: 'relative',
                                        color: '#2196F3', // 슬라이더의 기본 색상
                                        '& .MuiSlider-thumb': {
                                            backgroundColor: '#2196F3', // 슬라이더 핸들의 색상
                                        },
                                        '& .MuiSlider-track': {
                                            backgroundColor: '#2196F3', // 슬라이더 트랙의 색상
                                        },
                                        '& .MuiSlider-rail': {
                                            color: '#2196F3', // 슬라이더 레일의 색상
                                        },
                                        '& .MuiSlider-valueLabel': {
                                            backgroundColor: '#2196F3', // 슬라이더 값 레이블의 배경색
                                        },
                                    }}
                                    onMouseDown={handleSliderMouseDown}
                                    onMouseUp={handleSliderMouseUp}
                                />
                            </div>    
                        </Box>
                    </div>
                </HoverableDiv>
                <HoverableDiv onClick={handleClickUseStateFile}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>상태 파일 사용 여부</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>상태 파일 사용 여부를 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'200px', height:'45px', borderRadius:'4px'
                    }}>
                        <div onClick={(e) => e.stopPropagation()}>
                            <DarkBlueSwitch2
                                {...label}
                                size="medium"
                                checked={deviceInfo.useStateFile} // 스위치 상태를 checked 속성에 바인딩
                                onChange={handleUseStateFileSwitchChange} // 상태 변경 함수를 onChange 이벤트에 바인딩
                                sx={{ marginLeft: '0px' }} // 스위치를 왼쪽으로 이동
                            />
                        </div>
                        <div style={{fontSize:'14px', color:'#666666'}}>Use File</div>
                    </div>
                </HoverableDiv>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>상태 파일 저장 주기</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>상태 파일 저장 주기를 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'400px', height:'auto', borderRadius:'4px'
                    }}>
                        <Box sx={{ width: 400, height:'auto'}} >
                            <div style={{backgroundColor:'#9C27B0', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginLeft: '149px',
                                height:'16px',
                                textAlign: 'center'}}>period : {deviceInfo.saveStateFileInterval} minute, (5 to 100, step 5min)</div>
                            <div
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                            >
                                <Slider 
                                    value={typeof deviceInfo.saveStateFileInterval === 'number' ? deviceInfo.saveStateFileInterval : 10}
                                    onChange={handleSaveStateFileIntervalChange}
                                    valueLabelDisplay="auto"
                                    step={5}
                                    marks
                                    min={5}
                                    max={100}
                                    sx={{
                                        zIndex: 3,
                                        position: 'relative',
                                        color: '#9C27B0', // 슬라이더의 기본 색상
                                        '& .MuiSlider-thumb': {
                                            backgroundColor: '#9C27B0', // 슬라이더 핸들의 색상
                                        },
                                        '& .MuiSlider-track': {
                                            backgroundColor: '#9C27B0', // 슬라이더 트랙의 색상
                                        },
                                        '& .MuiSlider-rail': {
                                            color: '#9C27B0', // 슬라이더 레일의 색상
                                        },
                                        '& .MuiSlider-valueLabel': {
                                            backgroundColor: '#9C27B0', // 슬라이더 값 레이블의 배경색
                                        },
                                    }}
                                    onMouseDown={handleSliderMouseDown}
                                    onMouseUp={handleSliderMouseUp}
                                />
                            </div>    
                        </Box>
                    </div>
                </HoverableDiv>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>상태 파일 저장 경로</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>상태 파일을 저장할 경로를 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'400px', height:'auto', borderRadius:'4px'
                    }}>
                        <Box sx={{ width: 400, height:'auto'}} >
                            <TextField
                                id="saveStateFilePath"
                                label="Save Path : "
                                variant="outlined"
                                value={deviceInfo.saveStateFilePath || ''}
                                onChange={handleInputChange}
                                sx={{
                                    width: '100%',
                                    '& .MuiInputBase-input': {
                                        padding: '8px 12px',
                                        fontSize: '14px',
                                    },
                                    '& .MuiFormHelperText-root': {
                                        lineHeight: '1',
                                        minHeight: '2em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                    },
                                }}
                            /> 
                        </Box>
                    </div>
                </HoverableDiv>
                <HoverableDiv onClick={handleClickMonitorChildDevice}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>하위 단말 감시 여부</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>하위 단말 감시 여부를 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'200px', height:'45px', borderRadius:'4px'
                    }}>
                        <div onClick={(e) => e.stopPropagation()}>
                            <DarkBlueSwitch
                                {...label}
                                size="medium"
                                checked={deviceInfo.monitorChildDevice} // 스위치 상태를 checked 속성에 바인딩
                                onChange={handleMonitorChildDeviceSwitchChange} // 상태 변경 함수를 onChange 이벤트에 바인딩
                                sx={{ marginLeft: '0px' }} // 스위치를 왼쪽으로 이동
                            />
                        </div>
                        <div style={{fontSize:'14px', color:'#666666'}}>Monitor Child Device</div>
                    </div>
                </HoverableDiv>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>하위 단말 감시 주기</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>하위 단말 감시 주기를 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'400px', height:'auto', borderRadius:'4px'
                    }}>
                        <Box sx={{ width: 400, height:'auto'}} >
                            <div style={{backgroundColor:'#383C77', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginLeft: '149px',
                                height:'16px',
                                textAlign: 'center'}}>period : {deviceInfo.monitorChildDeviceInterval} second, (5 to 300, step 5sec)</div>
                            <div
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                            >
                                <Slider 
                                    value={typeof deviceInfo.monitorChildDeviceInterval === 'number' ? deviceInfo.monitorChildDeviceInterval : 10}
                                    onChange={handleMonitorChildDeviceIntervalChange}
                                    valueLabelDisplay="auto"
                                    step={5}
                                    marks
                                    min={5}
                                    max={300}
                                    sx={{
                                        zIndex: 3,
                                        position: 'relative',
                                        color: '#383C77', // 슬라이더의 기본 색상
                                        '& .MuiSlider-thumb': {
                                            backgroundColor: '#383C77', // 슬라이더 핸들의 색상
                                        },
                                        '& .MuiSlider-track': {
                                            backgroundColor: '#383C77', // 슬라이더 트랙의 색상
                                        },
                                        '& .MuiSlider-rail': {
                                            color: '#383C77', // 슬라이더 레일의 색상
                                        },
                                        '& .MuiSlider-valueLabel': {
                                            backgroundColor: '#383C77', // 슬라이더 값 레이블의 배경색
                                        },
                                    }}
                                    onMouseDown={handleSliderMouseDown}
                                    onMouseUp={handleSliderMouseUp}
                                />
                            </div>    
                        </Box>
                    </div>
                </HoverableDiv>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: '14-px', color: 'inherit' }}>DEK 유효 시간</div>
                        <div style={{ fontSize: '12px', color: '#757575' }}>DEK 유효 시간을 설정합니다.(설정: 1~172800분).</div>
                    </div>
                    <div style={{
                        display: 'flex', 
                        flexDirection: 'column', 
                        justifyContent: 'space-between', 
                        alignItems: 'flex-end',
                        width: '300px', 
                        borderRadius: '4px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', width: '100%' }}>
                            <FormControl >
                                <TextField
                                    id="dekExpirePeriod"
                                    variant="standard"
                                    type="number"
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    value={deviceInfo.dekExpirePeriod || ''}
                                    onChange={handleInputChange}
                                    helperText={helperTextDekExpirePeriod}
                                    FormHelperTextProps={{ style: { color: helperTextColorDekExpirePeriod } }}
                                    InputProps={{
                                        inputProps: {
                                        style: { textAlign: 'right' }, // 입력 텍스트를 오른쪽 정렬
                                        },
                                    }}
                                    sx={{
                                        width: '100%',
                                        marginTop: '15px', // TextField와 ButtonGroup 사이의 간격 추가
                                        '& .MuiInputBase-input': {
                                            padding: '6px 12px',
                                            fontSize: '14px',
                                        },
                                        '& .MuiFormHelperText-root': {
                                            fontSize: '10px',
                                            lineHeight: '1',
                                            minHeight: '1em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                        },
                                    }}
                                />
                            </FormControl >
                        </div>
                    </div>
                </HoverableDiv>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: '14-px', color: 'inherit' }}>DEK 재분배 시작 시간</div>
                        <div style={{ fontSize: '12px', color: '#757575' }}>DEK 재분배 시작 시간을 설정합니다.(설정: 1~30분).</div>
                    </div>
                    <div style={{
                        display: 'flex', 
                        flexDirection: 'column', 
                        justifyContent: 'space-between', 
                        alignItems: 'flex-end',
                        width: '300px', 
                        borderRadius: '4px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', width: '100%' }}>
                            <FormControl >
                                <TextField
                                    id="dekRefreshMargin"
                                    variant="standard"
                                    type="number"
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    value={deviceInfo.dekRefreshMargin || ''}
                                    onChange={handleInputChange}
                                    helperText={helperTextDekRefreshMargin}
                                    FormHelperTextProps={{ style: { color: helperTextColorDekRefreshMargin } }}
                                    InputProps={{
                                        inputProps: {
                                        style: { textAlign: 'right' }, // 입력 텍스트를 오른쪽 정렬
                                        },
                                    }}
                                    sx={{
                                        width: '100%',
                                        marginTop: '15px', // TextField와 ButtonGroup 사이의 간격 추가
                                        '& .MuiInputBase-input': {
                                            padding: '6px 12px',
                                            fontSize: '14px',
                                        },
                                        '& .MuiFormHelperText-root': {
                                            fontSize: '10px',
                                            lineHeight: '1',
                                            minHeight: '1em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                        },
                                    }}
                                />
                            </FormControl >
                        </div>
                    </div>
                </HoverableDiv>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: '14-px', color: 'inherit' }}>위치 결정자 설정 모드</div>
                        <div style={{ fontSize: '12px', color: '#757575' }}>PGW에서 스캔을 통해 등록한 IoT Device들 중 위치결정자로 사용할 IoT Device를 설정하는 모드</div>
                    </div>
                    <div style={{
                        display: 'flex', 
                        flexDirection: 'column', 
                        justifyContent: 'space-between', 
                        alignItems: 'flex-end',
                        width: '300px', 
                        borderRadius: '4px'
                    }}>
                        <div style={{ flex: 1 }}>
                            <ToggleButtonGroup
                                value={deviceInfo.iotLocator || ''}
                                exclusive
                                onChange={handleLocatorChange}
                                aria-label="vpn type"
                                sx={{
                                    '& .MuiToggleButton-root': {
                                        color: 'white',
                                        borderColor: '#171C61',
                                        fontSize: '13px', // 텍스트 크기 직접 설정
                                        '&.Mui-selected': {
                                            backgroundColor: '#171C61',
                                            '&:hover': { backgroundColor: '#383C77'},
                                            color: 'white',
                                        },
                                        '&:not(.Mui-selected)': {
                                            backgroundColor: 'white',
                                            color: 'black',
                                        },
                                    },
                                }}
                            >
                                <ToggleButton value={1} aria-label="gateway" sx={{padding:'4px 10px', fontSize:'13px'}}>
                                    자동
                                </ToggleButton>
                                <ToggleButton value={2} aria-label="client" sx={{padding:'4px 10px', fontSize:'13px'}}>
                                    수동
                                </ToggleButton>
                            </ToggleButtonGroup>
                        </div>
                    </div>
                </HoverableDiv>
            </Typography>
        </div>
    );
}

export default SystemSettingPgw;