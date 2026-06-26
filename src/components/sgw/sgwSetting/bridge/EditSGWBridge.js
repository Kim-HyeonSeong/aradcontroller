import { Box, Button, Card, CardContent, Dialog, Divider, FormControl, FormControlLabel, Grid, Radio, RadioGroup, TextField, Typography } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import * as CvtSgwConfBrgCmd from '../../../bulk_cmd/convert/sgw_conf/ConvertSgwConfBridgeCmd';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../cards/SesstionError';


const labels = [
    "ieee", "ieee vlan-bridge", "rstp", "rstp vlan-bridge", 
    "rstp ring", "rstp vlan-bridge ring", "mstp", "mstp ring", 
    "provider-rstp", "provider-rstp edge", "provider-mstp", 
    "provider-mstp edge", "rpvst+"
];

const EditSGWBridge = ({ show, onHide, editStatus, selectedSGWBridgeData, SGWData, onRefresh}) => {
    const [SGWValue, setSGWValue] = useState({});
    const [passBridgeGrpID, setPassBridgeGrpID] = useState(false);
    const [bridgeGrpID, setBridgeGrpID] = useState('');
    const [protocol, setProtocol] = useState('');
    const [passProtocol, setPassProtocol] = useState(false);
    const [helperTextChangeBID, setHelperTextChangeBID] = useState(' ');
    const [helperTextColorChangeBID, setHelperTextColorChangeBID] = useState('');
    const [isInitialBID, setIsInitialBID] = useState(true);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const handleChange = (e) => {
        const { id, value } = e.target;

        if (id === 'bridgeGrpID') {
            setBridgeGrpID(value);
            setPassBridgeGrpID(value.length > 0);
            setIsInitialBID(false);
        }
    }

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '400px', // 최소 너비를 800px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 1,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const handleCancleButton = () => {
        setPassBridgeGrpID(false);
        setBridgeGrpID('');
        setHelperTextChangeBID(' ');
        setHelperTextColorChangeBID('');
        setIsInitialBID(true);
        setProtocol('');
        setPassProtocol(false);
        
        onHide();
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);

        handleCancleButton();
        onRefresh();
    }

    const handleRadioChange = (event) => {
        setProtocol(event.target.value);
        setPassProtocol(true);
    };

    const buildSendData = () => {
        const sendData = {
            gtw_id : Number(SGWData.value),
            cmd : Number(1),
            brg_id: Number(bridgeGrpID),
            protocol : labels.indexOf(protocol) + 1,
        };

        return sendData;
    }

    const handleButtonNEWSGWBridge = () => {
        const sendData = buildSendData();
        console.log(sendData);

        let cmd = CvtSgwConfBrgCmd.getSgwConfBrgCreateToBulkCmd(
            SGWData.value,
            sendData
        );

        setCmdData(cmd);
        setModalBulkCmd(true);
    }

    const handleButtonEditSGWBridge = () => {
        console.log('SGW Bridge 수정');
    }

    useEffect(() => {
        if (isInitialBID) {
            setHelperTextChangeBID(' ');
            setHelperTextColorChangeBID('');
        } else if ( bridgeGrpID === '') {
            setHelperTextChangeBID('Please input available Bridge ID(1~32)');
            setHelperTextColorChangeBID('#CE0000');
        } else if ( bridgeGrpID < 1 || bridgeGrpID > 32 ) {
            setHelperTextChangeBID('Please input available Bridge ID(1~32)');
            setHelperTextColorChangeBID('#CE0000');
        } else {
            setHelperTextChangeBID(' ');
            setHelperTextColorChangeBID('');
            setPassBridgeGrpID(true);
        }
    }, [bridgeGrpID, isInitialBID]);

    useEffect(() => {
        if (show) {
            setSGWValue(SGWData || {}); // SGWData가 undefined일 경우 빈 객체를 설정
            console.log(SGWData);
        }
    }, [show, SGWData]);

    useEffect(() => {
        if (show && editStatus && selectedSGWBridgeData) {
            setBridgeGrpID(selectedSGWBridgeData.id || '');
            setProtocol(labels[selectedSGWBridgeData.protocol - 1] || ''); // protocol 값을 라벨로 매핑하여 설정

            setPassBridgeGrpID(true);
            setPassProtocol(true);

            console.log(selectedSGWBridgeData);
        }
    }, [show, editStatus, selectedSGWBridgeData]);

    return (
        <div>
            <Dialog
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
                            height: '60px',
                        }}>
                            <div style={{margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                                {
                                    editStatus === true ? `SGW(`+SGWValue.value+`) Bridge 수정` : `SGW(`+SGWValue.value+`) Bridge 생성`
                                }
                            </div>
                        </div>
                        <div>
                            <Card sx={{overflowY: 'auto', width:'auto'}}>
                                <CardContent>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        fontSize:'14px', padding:'0px 10px 0px'}}>
                                        <div style={{width:'180px', height:'25px', padding:'5px 0px 20px 0px', fontSize:'14px', fontWeight:'bold'}}>Bridge Group ID</div>
                                        <TextField
                                            autoComplete='off'
                                            id='bridgeGrpID'
                                            variant="standard"
                                            style={{width:'100%'}}
                                            value={ bridgeGrpID || ''}
                                            onChange={handleChange}
                                            helperText={helperTextChangeBID}
                                            FormHelperTextProps={{ style: {color: helperTextColorChangeBID}}}
                                            sx={{
                                                '& .MuiOutlinedInput-input': {
                                                    padding: '8px'
                                                },
                                            }}
                                        />
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        fontSize:'14px', padding:'0px 10px 10px'}}>
                                        <div style={{width:'130px', height:'25px', padding:'5px 0px 20px 0px', fontSize:'14px', fontWeight:'bold'}}>Protocol</div>
                                        <FormControl sx={{
                                            width: '320px', // 원하는 너비 설정
                                        }}>
                                            <RadioGroup
                                                row
                                                aria-labelledby="demo-row-radio-buttons-group-label"
                                                name="row-radio-buttons-group"
                                                value={protocol}
                                                onChange={handleRadioChange}
                                            >
                                            <Grid container>
                                                {labels.map((label, index) => (
                                                    <Grid item xs={6} key={index}>
                                                    <FormControlLabel
                                                        value={label}
                                                        control={
                                                            <Radio
                                                                sx={{
                                                                    '&.Mui-checked': {
                                                                        color: '#171C61',
                                                                    },
                                                                }}
                                                            />
                                                        }
                                                        label={label}
                                                        labelPlacement="start"
                                                        sx={{
                                                            marginLeft: '0px', // margin-left 제거
                                                            '.MuiFormControlLabel-label': { fontSize: '13px' }, // 글씨 크기 조정
                                                        }}
                                                    />
                                                    </Grid>
                                                ))}
                                                </Grid>
                                            </RadioGroup>
                                        </FormControl>
                                    </Typography>
                                </CardContent>
                                <Divider />
                                <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                                <Button variant="contained" onClick={handleCancleButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                                {
                                    editStatus === true ? (
                                        <Button
                                            variant="contained"
                                            onClick={handleButtonEditSGWBridge}
                                            disabled={!(passBridgeGrpID && passProtocol)}
                                            sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                        >
                                            확인
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="contained"
                                            onClick={handleButtonNEWSGWBridge}
                                            disabled={!(passBridgeGrpID && passProtocol)}
                                            sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                        >
                                            확인
                                        </Button>
                                    )
                                }
                                </div>
                            </Card>
                        </div>
                    </div>
                    <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>   
                </Box>
            </Dialog>
        </div>
    );
};

export default EditSGWBridge;