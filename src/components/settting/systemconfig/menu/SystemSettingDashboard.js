import { alpha, Box, Divider, FormControl, Slider, styled, Switch, TextField, Typography } from '@mui/material';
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
  


const SystemSettingDashboard = ({dashboardInfo, setSystemInfo, userPerm, adminPerm }) => {
    const [isSliderActive, setIsSliderActive] = useState(false);


    const handleSliderMouseDown = () => {
        setIsSliderActive(true);
    };
    
      const handleSliderMouseUp = () => {
        setIsSliderActive(false);
    };

    const handleSliderMouseLeave = () => {
        setIsSliderActive(false);
    };

    const handleDashboardDurationChange = (event, newValue) => {
        setSystemInfo(prev => ({
            ...prev,
            dashboard: {
                ...prev.dashboard,
                Duration: newValue
            }
        }));
    };

    const handleLogDurationChange = (event, newValue) => {
        setSystemInfo(prev => ({
            ...prev,
            dashboard: {
                ...prev.dashboard,
                logDuration: newValue
            }
        }));
    };


    return (
        <div>
            <Typography component='div' sx={{border:'1px solid #DDDDDD'}}>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>조회 주기</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>DashBoard 조회 주기를 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'400px', height:'auto', borderRadius:'4px'
                    }}>
                        <Box sx={{ width: 400, height:'auto'}} >
                            <div style={{backgroundColor:'#009688', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginLeft: '149px',
                                height:'16px',
                                textAlign: 'center'}}>period : {dashboardInfo.Duration} second, (5 to 60, step 5sec)</div>
                            <div
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                            >
                                <Slider 
                                    value={typeof dashboardInfo.Duration === 'number' ? dashboardInfo.Duration : 30}
                                    onChange={handleDashboardDurationChange}
                                    valueLabelDisplay="auto"
                                    step={5}
                                    marks
                                    min={5}
                                    max={60}
                                    sx={{
                                        zIndex: 3,
                                        position: 'relative',
                                        color: '#009688', // 슬라이더의 기본 색상
                                        '& .MuiSlider-thumb': {
                                            backgroundColor: '#009688', // 슬라이더 핸들의 색상
                                        },
                                        '& .MuiSlider-track': {
                                            backgroundColor: '#009688', // 슬라이더 트랙의 색상
                                        },
                                        '& .MuiSlider-rail': {
                                            color: '#009688', // 슬라이더 레일의 색상
                                        },
                                        '& .MuiSlider-valueLabel': {
                                            backgroundColor: '#009688', // 슬라이더 값 레이블의 배경색
                                        },
                                    }}
                                    onMouseDown={handleSliderMouseDown}
                                    onMouseUp={handleSliderMouseUp}
                                />
                            </div>    
                        </Box>
                    </div>
                </HoverableDiv>
                <Divider sx={{color:'#DDDDDD'}}/>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>로그 조회 주기</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>로그 조회 주기를 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'400px', height:'auto', borderRadius:'4px'
                    }}>
                        <Box sx={{ width: 400, height:'auto'}} >
                            <div style={{backgroundColor:'#FF9800', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginLeft: '149px',
                                height:'16px',
                                textAlign: 'center'}}>period : {dashboardInfo.logDuration} second, (5 to 60, step 5sec)</div>
                            <div
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                            >
                                <Slider 
                                    value={typeof dashboardInfo.logDuration === 'number' ? dashboardInfo.logDuration : 30}
                                    onChange={handleLogDurationChange}
                                    valueLabelDisplay="auto"
                                    step={5}
                                    marks
                                    min={5}
                                    max={60}
                                    sx={{
                                        zIndex: 3,
                                        position: 'relative',
                                        color: '#FF9800', // 슬라이더의 기본 색상
                                        '& .MuiSlider-thumb': {
                                            backgroundColor: '#FF9800', // 슬라이더 핸들의 색상
                                        },
                                        '& .MuiSlider-track': {
                                            backgroundColor: '#FF9800', // 슬라이더 트랙의 색상
                                        },
                                        '& .MuiSlider-rail': {
                                            color: '#FF9800', // 슬라이더 레일의 색상
                                        },
                                        '& .MuiSlider-valueLabel': {
                                            backgroundColor: '#FF9800', // 슬라이더 값 레이블의 배경색
                                        },
                                    }}
                                    onMouseDown={handleSliderMouseDown}
                                    onMouseUp={handleSliderMouseUp}
                                />
                            </div>    
                        </Box>
                    </div>
                </HoverableDiv>
            </Typography>
        </div>
    );
}

export default SystemSettingDashboard;