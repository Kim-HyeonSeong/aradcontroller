import { Box, Button, Divider, Step, StepLabel, Stepper, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import React, { useState } from 'react';
import IotScanPGWSelect from './IotScanPGWSelect';
import IotScanPGWLanScan from './IotScanPGWLanScan';
import IotScanPGWIotScan from './IotScanPGWIotScan';
import IotScanPGWResult from './IotScanPGWResult';


const steps = ['PGW 선택', 'PGW 조회', 'SCAN','SCAN 결과'];

const stepIcons = [
    <EditIcon sx={{fontSize:15}}/>,
    <AssignmentIcon sx={{fontSize:15}}/>,
    <AssignmentIcon sx={{fontSize:15}}/>,
    <AssignmentTurnedInIcon sx={{fontSize:15}}/>
];

const StepIcon = ({ icon, active, completed }) => {
    return (
        <Box 
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 25, height: 25,
                borderRadius: '50%',
                backgroundColor: active || completed ? '#171C61' : '#E0E0E0',
                color: 'white',
            }}
        >
            {stepIcons[icon - 1]}
        </Box>
    );
};

const IotDvcScan = () => {
    const [activeStep, setActiveStep] = useState(0);
    const [skipped, setSkipped] = useState(new Set());
    const [SelectedPGWData, setSelectedPGWData] = useState([]);
    const [SelectedPGWLanData, setSelectedPGWLanData] = useState([]);
    const [IotScanData, setIotScanData] = useState([]);

    const [passPGW, setPassPGW] = useState(false);
    const [passPGWLanScan, setPassPGWLanScan] = useState(false);
    const [passIotScan, setPassIotScan] = useState(false);

    const isStepSkipped = (step) => {
        return skipped.has(step);
    };

    const handleReset = () => {
        setActiveStep(0);
        setPassPGW(false);
        setPassPGWLanScan(false);
        setPassIotScan(false);
    };

    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };
    
    const handleNext = () => {
        let newSkipped = skipped;
        if (isStepSkipped(activeStep)) {
          newSkipped = new Set(newSkipped.values());
          newSkipped.delete(activeStep);
        }
    
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
        setSkipped(newSkipped);
    };

    const handleNextStep = async () => {
        if (activeStep === 0) {
            //await getAllPolicyGroup(); // policyGroup이 업데이트되면 useEffect에서 checkGroupData가 호출됩니다.
        }
        if (activeStep === 1) {
            //await getAllPolicy();
        }
        if (activeStep === 2) {
            //policyCmdOpen();
            //return; // handleNext() 실행을 중단
        }
        handleNext();
    };

    return (
        <div style={{padding:'20px'}}>
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div style={{fontSize:'23px', fontWeight:'bold', color:'#42A5F5', whiteSpace:'nowrap'}}>IoT Device Scan</div>
            </div>
            <Divider sx={{margin:'20px 0px'}}/>
            <Box sx={{ width:'100%' }}>
                <Stepper activeStep={activeStep}>
                    {steps.map((label, index) => {
                        const stepProps = {};
                        const labelProps = {
                            StepIconComponent: StepIcon,
                            optional: (
                                <Typography variant="caption" sx={{color : activeStep > index || activeStep === index ? '#171C61' : 'text.secondary'}}>
                                    {index === 0 ? "" : index === 1 ? "LAN 조회 및 SCAN 범위 설정" : index === 2 ? "IoT 디바이스 SCAN" : 'IoT 디바이스 추가 및 PGW 매핑'}
                                </Typography>
                            ),
                        };

                        if (isStepSkipped(index)) {
                            stepProps.completed = false;
                        }

                        return (
                            <Step key={label} {...stepProps}>
                                <StepLabel
                                    {...labelProps}
                                    sx={{
                                        '& .MuiStepLabel-label': {
                                            color: activeStep >= index ? '#171C61' : 'text.secondary',
                                            fontWeight: activeStep >= index ? 500 : 'normal', // font-weight 조정
                                        },
                                        '& .MuiStepLabel-label.Mui-active': {
                                            color: '#171C61', // active 상태일 때 색상 강제 지정
                                            fontWeight: 500,  // active 상태일 때 font-weight 설정
                                        },
                                        '& .MuiStepLabel-label.Mui-completed': {
                                            color: '#171C61', // completed 상태일 때 색상 강제 지정
                                            fontWeight: 500,  // completed 상태일 때 font-weight 설정
                                        },
                                    }}
                                >
                                    {label}
                                </StepLabel>
                            </Step>
                        );
                    })}
                </Stepper>
                <Divider sx={{marginTop:'20px'}}/>
                <Box sx={{ width:'100%', padding:'10px', paddingBottom:'0px', boxSizing: 'border-box', height:'auto'}}>
                {
                    activeStep === 0 && (
                    <>
                        <IotScanPGWSelect setPgwData={setSelectedPGWData} setPassPGW={setPassPGW} />
                    </>
                    )
                }
                </Box>
                <Box sx={{ width:'100%', padding:'10px', paddingBottom:'0px', boxSizing: 'border-box', height:'auto'}}>
                {
                    activeStep === 1 && (
                    <>
                        <IotScanPGWLanScan pgwData={SelectedPGWData} setSelLanData={setSelectedPGWLanData} setPassPGWLanScan={setPassPGWLanScan} />
                    </>
                    )
                }
                </Box>
                <Box sx={{ width:'100%', padding:'10px', paddingBottom:'0px', boxSizing: 'border-box', height:'auto'}}>
                {
                    activeStep === 2 && (
                    <>
                        <IotScanPGWIotScan pgwLanData={SelectedPGWLanData} setIotScanData={setIotScanData} setPassIot={setPassIotScan}/>
                    </>
                    )
                }
                </Box>
                <Box sx={{ width:'100%', padding:'10px', paddingBottom:'0px', boxSizing: 'border-box', height:'auto'}}>
                {
                    activeStep === 3 && (
                    <>
                        <IotScanPGWResult IotScanData={IotScanData} />
                    </>
                    )
                }
                </Box>
                <Box sx={{ width: '100%' }}>
                    <hr style={{ margin:'0px', marginLeft:'3px', border:'1.5px solid #dddddd',}}/>
                    <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', pt: 2 }}>
                        {/* 초기화 버튼 항상 표시 */}
                        <Button 
                            variant="contained"
                            onClick={handleReset} 
                            sx={{ minWidth:'56px', padding:'4px 6px', backgroundColor:'#3F51B5', '&:hover': { backgroundColor: '#5A69BE'} }}
                        >
                            초기화
                        </Button>
                        
                        {/* 이전 버튼 */}
                        {/* <Button
                            variant="contained"
                            disabled={activeStep === 0}
                            onClick={handleBack}
                            sx={{ mr: 1, minWidth:'56px', padding:'4px 6px', backgroundColor:'#3F51B5', '&:hover': { backgroundColor: '#5A69BE'}}}
                        >
                            이전
                        </Button> */}
                        
                        
                        {/* 다음 또는 완료 버튼 */}
                        {
                            activeStep === 3 ? (null) : (
                                <Button 
                                    variant="contained"
                                    onClick={handleNextStep}
                                    disabled={(activeStep === 0 && !passPGW) || (activeStep === 1 && !passPGWLanScan) || (activeStep === 2 && !passIotScan)} // 첫 스텝이고 importFile이 없을 때만 비활성화
                                    sx={{ ml: 1, minWidth: '56px', padding: '4px 6px', backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' }}}
                                >
                                    다음
                                </Button>
                            )
                        }
                        

                        {/* 스킵 버튼 (필요할 때만 표시) 
                        {/* {isStepOptional(activeStep) && (
                            <Button 
                                color="inherit" 
                                onClick={handleSkip} 
                                sx={{ mr: 1 }}
                            >
                                스킵
                            </Button>
                        )}
                        */}
                    </Box>
                </Box>
            </Box>
        </div>
    );
};

export default IotDvcScan;