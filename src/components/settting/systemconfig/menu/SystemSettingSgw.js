import { alpha, Box, Button, ButtonGroup, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, MenuItem, Slider, styled, Switch, TextField, Typography } from '@mui/material';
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

const CustomButton = styled('div')(({ theme, selected, position }) => ({
    fontSize: '10px', // 글씨 크기,
    padding: '4px 15px', // 안쪽 여백
    border: 'none', // 테두리 제거
    borderTopLeftRadius: position === 'first' ? '50px' : '0px',
    borderBottomLeftRadius: position === 'first' ? '50px' : '0px',
    borderTopRightRadius: position === 'last' ? '50px' : '0px',
    borderBottomRightRadius: position === 'last' ? '50px' : '0px',
    backgroundColor: selected ? '#171C61' : 'white', // 선택된 버튼과 선택되지 않은 버튼의 배경색
    color: selected ? 'white' : '#666666', // 선택된 버튼과 선택되지 않은 버튼의 글씨 색상
    cursor: 'pointer', // 클릭 가능하게 설정
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    '&:hover': {
        backgroundColor: selected ? '#171C61' : '#f0f0f0', // 선택된 버튼과 선택되지 않은 버튼의 호버 배경색
    },
}));

const SystemSettingSgw = ({ sgwinfo, setSystemInfo, userPerm, adminPerm }) => {
    const [isSliderActive, setIsSliderActive] = useState(false);
    const [helperTextTunnelSyncInterval, setHelperTextTunnelSyncInterval] = useState(' ');
    const [helperTextColorTunnelSyncInterval, setHelperTextColorTunnelSyncInterval] = useState('');
    const [passTunnelSync, setPassTunnelSync] = useState(false);

    const tunnelSyncbuttons = [
        { value: '0', label: '미사용' },
        { value: '65535', label: '자동' },
        { value: '설정', label: '설정' }
    ];

    const handleInputChange = (event) => {
        const { id, value } = event.target;

        if (id === 'tunnelSyncInterval') {
            setSystemInfo((prevState) => ({
                ...prevState,
                sgw: {
                    ...prevState.sgw,
                    tunnelSyncInterval: value === '' ? '' : Number(value), // 숫자로 변환
                },
            }));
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

    const handleKeepAliveCountChange = (event, newValue) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            sgw: {
                ...prevState.sgw,
                keepAliveCount: newValue,
            },
        }));
    };

    const handleKeepAliveIntervalChange = (event, newValue) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            sgw: {
                ...prevState.sgw,
                keepAliveInterval: newValue,
            },
        }));
    };

    const handleButtonClickTunnelSync = (button) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            sgw: {
                ...prevState.sgw,
                tunnelSyncOpt: button,
            },
        }));
    };

    const handleTunnelCreateTrafficLimitChange = (event, newValue) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            sgw: {
                ...prevState.sgw,
                tunnelCreateTrafficLimit: newValue,
            },
        }));
    };

    const handleUsePMTUDSwitchChange = (event) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            sgw: {
                ...prevState.sgw,
                usePmtud: event.target.checked,
            },
        }));
    };

    const handleClickUsePMTUD = (event) => {
        setSystemInfo((prevState) => ({
            ...prevState,
            sgw: {
                ...prevState.sgw,
                usePmtud: !prevState.sgw.usePmtud,
            },
        }));
    }

    useEffect(() => {
        if (sgwinfo.tunnelSyncOpt === '설정') {
            if (sgwinfo.tunnelSyncInterval >= 65535 || sgwinfo.tunnelSyncInterval < 1) {
                setHelperTextTunnelSyncInterval('1~65534 사이의 값을 입력하세요.');
                setHelperTextColorTunnelSyncInterval('#CE0000');
                setPassTunnelSync(false);
            } else {
                setHelperTextTunnelSyncInterval(' ');
                setHelperTextColorTunnelSyncInterval('');
                setPassTunnelSync(true);
            }
        }
    }, [sgwinfo.tunnelSyncOpt, sgwinfo.tunnelSyncInterval]);

    return (
        <div>
            <Typography component='div' sx={{border:'1px solid #DDDDDD'}}>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>Keep Alive 시도 횟수</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>Keep Alive 시도 횟수를 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'400px', height:'auto', borderRadius:'4px'
                    }}>
                        <Box sx={{ width: 400, height:'auto' }} >
                            <div style={{backgroundColor:'#383C77', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                textAlign: 'center',
                                marginLeft: '149px',
                                height:'16px',
                            }}>count : {sgwinfo.keepAliveNum}, (1 to 10, step 1)</div>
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
                                    value={typeof sgwinfo.keepAliveNum === 'number' ? sgwinfo.keepAliveNum : 1}
                                    onChange={handleKeepAliveCountChange}
                                    valueLabelDisplay="auto"
                                    step={1}
                                    marks
                                    min={1}
                                    max={10}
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
                        <div style={{fontSize:'14px', color:'inherit'}}>Keep Alive 간격</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>Keep Alive 간격을 설정합니다.</div>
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
                                textAlign: 'center'}}>period : {sgwinfo.keepAliveInterval} second, (5 to 300, step 5sec)</div>
                            <div
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                            >
                                <Slider 
                                    value={typeof sgwinfo.keepAliveInterval === 'number' ? sgwinfo.keepAliveInterval : 5}
                                    onChange={handleKeepAliveIntervalChange}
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
                        <div style={{fontSize:'14px', color:'inherit'}}>Concurrent Tunnel Create Limit</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>동시에 터널을 생성 할 수 있는 제한값을 설정합니다.</div>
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
                                paddingTop:'0px',
                                height:'16px',
                                textAlign: 'center'}}>tunnel : {sgwinfo.tunnelCreateTrafficLimit} 개, (5 to 100, step 5)</div>
                            <div
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                            >
                                <Slider 
                                    value={typeof sgwinfo.tunnelCreateTrafficLimit === 'number' ? sgwinfo.tunnelCreateTrafficLimit : 5}
                                    onChange={handleTunnelCreateTrafficLimitChange}
                                    valueLabelDisplay="auto"
                                    step={5}
                                    marks
                                    min={5}
                                    max={100}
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
                <HoverableDiv onClick={handleClickUsePMTUD}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>PMTUD 사용</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>PMTUD 사용 여부를 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'200px', height:'45px', borderRadius:'4px'
                    }}>
                        <div onClick={(e) => e.stopPropagation()}>
                            <DarkBlueSwitch
                                {...label}
                                size="medium"
                                checked={!!sgwinfo.usePmtud} // 스위치 상태를 checked 속성에 바인딩
                                onChange={handleUsePMTUDSwitchChange} // 상태 변경 함수를 onChange 이벤트에 바인딩
                                sx={{ marginLeft: '0px' }} // 스위치를 왼쪽으로 이동
                            />
                        </div>
                        <div style={{fontSize:'14px', color:'#666666'}}>Use PMTUD</div>
                    </div>
                </HoverableDiv>
                <HoverableDiv style={{ height: sgwinfo.tunnelSyncOpt === '설정' ? '120px' : '60px' }}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: '14-px', color: 'inherit' }}>터널 동기 주기</div>
                        <div style={{ fontSize: '12px', color: '#757575' }}>터널 동기 주기를 설정합니다. (설정 : 1 ~ 65534초)</div>
                    </div>
                    <div style={{
                        display: 'flex', 
                        flexDirection: 'column', 
                        justifyContent: 'space-between', 
                        alignItems: 'flex-end',
                        width: '300px', 
                        height: sgwinfo.tunnelSyncOpt === '설정' ? '90px' : '30px', 
                        borderRadius: '4px'
                    }}>
                        <Box sx={{
                            boxShadow: 3, 
                            borderRadius: 4, 
                            display: 'flex', 
                            flexDirection: 'column', 
                            justifyContent: 'center', 
                            alignItems: 'center', 
                            height: '100%'
                        }}>
                        <ButtonGroup variant="text" aria-label="Basic button group"
                            sx={{
                            height: '25px', // 높이
                            borderRadius: '4px', // 모서리 둥글기
                            '& .MuiButtonGroup-grouped:not(:last-of-type)': {
                                borderRight: 'none', // border-right 속성 제거
                            },
                            '& .MuiButtonGroup-grouped': {
                                borderColor: 'transparent', // border-color 속성 제거
                            }
                            }}
                        >
                            {tunnelSyncbuttons.map((btn, index) => {
                            const isSelected = sgwinfo.tunnelSyncOpt === btn.value;
                            const position = index === 0 ? 'first' : index === tunnelSyncbuttons.length - 1 ? 'last' : 'middle';
                            
                            return (
                                <CustomButton
                                key={btn.value}
                                selected={isSelected}
                                position={position}
                                onClick={() => handleButtonClickTunnelSync(btn.value)}
                                sx={{
                                    height: '25px',
                                    padding: '0px 20px',
                                }}
                                >
                                {btn.label}
                                </CustomButton>
                            );
                            })}
                        </ButtonGroup>
                        </Box>
                        {
                        sgwinfo.tunnelSyncOpt === '설정' &&
                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', width: '100%' }}>
                            <FormControl >
                                <TextField
                                    id="tunnelSyncInterval"
                                    label="터널 동기 주기 : "
                                    variant="standard"
                                    type="number"
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    value={typeof sgwinfo.tunnelSyncInterval === 'number' ? sgwinfo.tunnelSyncInterval : ''}
                                    onChange={handleInputChange}
                                    helperText={helperTextTunnelSyncInterval}
                                    FormHelperTextProps={{ style: { color: helperTextColorTunnelSyncInterval } }}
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
                        }
                    </div>
                </HoverableDiv>
            </Typography>
        </div>
    );
}

export default SystemSettingSgw;