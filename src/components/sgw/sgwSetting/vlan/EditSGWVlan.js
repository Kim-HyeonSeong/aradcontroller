import { Box, Button, Card, CardContent, Chip, Dialog, Divider, Modal, TextField, Typography } from '@mui/material';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import SelectedVlanIntf from './SelectedVlanIntf';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtSgwConfVlanCmd from '../../../bulk_cmd/convert/sgw_conf/ConvertSgwConfVlanCmd';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../cards/SesstionError';


const EditSGWVlan = ({show, onHide, editStatus, selectedSGWVlanData , SGWData, onRefresh}) => {
    const [SGWValue, setSGWValue] = useState({});
    const [vlanID, setVlanID] = useState('');
    const [bridgeGrpID, setBridgeGrpID] = useState('');
    const [intfData, setIntfData] = useState([]);

    const [passVlanID, setPassVlanID] = useState(false);
    const [passBridgeGrpID, setPassBridgeGrpID] = useState(false);

    const [helperTextChangeVlanID, setHelperTextChangeVlanID] = useState(' ');
    const [helperTextColorChangeVlanID, setHelperTextColorChangeVlanID] = useState('');
    const [isInitialVlanID, setIsInitialVlanID] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextChangeBID, setHelperTextChangeBID] = useState(' ');
    const [helperTextColorChangeBID, setHelperTextColorChangeBID] = useState('');
    const [isInitialBID, setIsInitialBID] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const nextIdRef = useRef(intfData.length); // 현재 ID 값을 추적

    const handleChange = (e) => {
        const { id, value } = e.target;

        if (id === 'vlanID') {
            setVlanID(value);
            setPassVlanID(value.length > 0);
            setIsInitialVlanID(false);
        } else if (id === 'bridgeGrpID') {
            setBridgeGrpID(value);
            setPassBridgeGrpID(value.length > 0);
            setIsInitialBID(false);
        }
    }

    const handleCancleButton = () => {
        resetData();
        onHide();
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);

        handleCancleButton();
        onRefresh();
    }

    const resetData = () => {
        setPassVlanID(false);
        setPassBridgeGrpID(false);
        setVlanID('');
        setBridgeGrpID('');
        setIntfData([]);
        setHelperTextChangeVlanID(' ');
        setHelperTextColorChangeVlanID('');
        setHelperTextChangeBID(' ');
        setHelperTextColorChangeBID('');
        setIsInitialVlanID(true);
        setIsInitialBID(true);
    }

    const buildSendData = () => {
        const sendData = {
            gtw_id : Number(SGWData.value),
            cmd : Number(1),
            vlan_id: Number(vlanID),
            brg_id : Number(bridgeGrpID),
        };

        return sendData;
    }

    const handleButtonNEWSGWVlan = () => {
        const sendData = buildSendData();
        console.log(sendData);

        let cmd = CvtSgwConfVlanCmd.getSgwConfVlanCreateToBulkCmd(
            SGWData.value,
            sendData
        )

        setCmdData(cmd);
        setModalBulkCmd(true);
    }

    const handleButtonEditSGWVlan = () => {
        resetData();
        onHide();
    }

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '500px', // 최소 너비를 800px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 1,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    useEffect(() => {
        if (show) {
            setSGWValue(SGWData || {}); // SGWData가 undefined일 경우 빈 객체를 설정
            console.log(SGWData);
        }
    }, [show, SGWData]);

    useEffect(() => {
        if (show && editStatus && selectedSGWVlanData) {
            setVlanID(selectedSGWVlanData.id || ''); // 확인: vlanID는 selectedSGWVlanData.id로 설정하는 것이 맞습니까?
            setBridgeGrpID(selectedSGWVlanData.bridge_group_id || ''); // 확인: bridgeGrpID는 selectedSGWVlanData.bridge_group_id로 설정하는 것이 맞습니까?
            setIntfData(selectedSGWVlanData.intf_list.split(', ').map(item => item.trim())); // 확인: intf_list가 문자열로 되어 있는지 확인하고 배열로 변환합니다.
            console.log(selectedSGWVlanData);
        }
    }, [show, editStatus, selectedSGWVlanData]);

    useEffect(() => {
        if (show) {
            console.log(selectedSGWVlanData);
        }
    }, [show, selectedSGWVlanData]);

    useEffect(() => {
        if (isInitialVlanID) {
            setHelperTextChangeVlanID(' ');
            setHelperTextColorChangeVlanID('');
        } else if ( vlanID === '') {
            setHelperTextChangeVlanID('Please input available VLAN ID(2~4094)');
            setHelperTextColorChangeVlanID('#CE0000');
        } else if ( vlanID < 2 || vlanID > 4094 ) {
            setHelperTextChangeVlanID('Please input available VLAN ID(2~4094)');
            setHelperTextColorChangeVlanID('#CE0000');
        } else {
            setHelperTextChangeVlanID(' ');
            setHelperTextColorChangeVlanID('');
            setPassVlanID(true);
        }
    }, [vlanID, isInitialVlanID]);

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
        if (show && SGWValue && SGWValue.value) {
            console.log('SGWValue : ', SGWValue);
        }
    }, [show, SGWValue]);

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
                                    editStatus === true ? `SGW(`+SGWValue.value+`) VLAN 수정` : `SGW(`+SGWValue.value+`) VLAN 생성`
                                }
                            </div>
                        </div>
                        <div>
                            <Card sx={{overflowY: 'auto', width:'auto'}}>
                                <CardContent>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        fontSize:'14px', padding:'0px 10px'}}>
                                        <div style={{width:'180px', height:'23px', padding:'5px 0px 20px 0px', fontSize:'14px', fontWeight:'bold'}}>VLAN ID</div>
                                        <TextField
                                            autoComplete='off'
                                            id='vlanID'
                                            variant="standard"
                                            style={{width:'100%'}}
                                            value={vlanID || ''}
                                            onChange={handleChange}
                                            helperText={helperTextChangeVlanID}
                                            FormHelperTextProps={{ style: {color: helperTextColorChangeVlanID}}}
                                            sx={{
                                                '& .MuiInputBase-input': {
                                                    fontSize: '14px', // 글씨 크기 설정
                                                },
                                                '& .MuiOutlinedInput-input': {
                                                    padding: '8px'
                                                },
                                            }}
                                        />
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        fontSize:'14px', padding:'0px 10px'}}>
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
                                                '& .MuiInputBase-input': {
                                                    fontSize: '14px', // 글씨 크기 설정
                                                },
                                                '& .MuiOutlinedInput-input': {
                                                    padding: '8px'
                                                },
                                            }}
                                        />
                                    </Typography>
                                    {/* <Typography component='div' style={{ display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px' }}>
                                        <div style={{width:'70px', height:'20px', padding:'5px 0px 5px 0px', fontSize:'16px', fontWeight:'bold'}}>Member</div>
                                        <Button 
                                            variant="contained"
                                            size="small"
                                            sx={{
                                                marginLeft:'0px',
                                                marginRight:'5px',
                                                background: buttonBgColor,
                                                '&:hover': { backgroundColor: buttonHoverBgColor },
                                                // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                                                opacity: 1,
                                                cursor:"pointer"
                                            }}
                                            onClick={addVlanMember} // 클릭 이벤트에 핸들러 연결
                                        >
                                            <PlaylistAddIcon/>&nbsp;Add
                                        </Button>
                                    </Typography>
                                    <Typography component='div' style={{ display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px' }}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            width: '100%',
                                            flexWrap: 'wrap',
                                            alignItems: 'center',
                                            border: '1px solid #bdbdbd',
                                            borderRadius: '4px',
                                            padding: '8px',
                                            minHeight: '56px'
                                        }}
                                    >
                                        {intfData.map((chip, index) => (
                                            <Chip
                                                key={index}
                                                label={chip}
                                                onDelete={handleDelete(chip)}
                                                sx={{ m: 0.5 }}
                                            />
                                        ))}
                                    </Box>
                                    </Typography> */}
                                </CardContent>
                                <Divider />
                                <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                                    <Button variant="contained" onClick={handleCancleButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                                    {
                                        editStatus === true ? (
                                            <Button
                                                variant="contained"
                                                onClick={handleButtonEditSGWVlan}
                                                disabled={!(passVlanID && passBridgeGrpID)}
                                                sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                            >
                                                확인
                                            </Button>
                                        ) : (
                                            <Button
                                                variant="contained"
                                                onClick={handleButtonNEWSGWVlan}
                                                disabled={!(passVlanID && passBridgeGrpID)}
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

export default EditSGWVlan;