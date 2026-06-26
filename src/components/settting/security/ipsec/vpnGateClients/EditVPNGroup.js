import { Box, Button, Modal, TextField, Typography, ToggleButtonGroup, ToggleButton, Divider } from '@mui/material';
import { getAllowSetting } from '../../../../../service/Service';
import { v4 as uuidv4 } from 'uuid';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { SnackbarAlertContext } from '../../../../../actions/SnackbarAlert';
import * as CvtVpnGroup from '../../../../bulk_cmd/convert/ipsec/ConvertIpsecVpnGroupCmd'; 
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';


const EditVPNGroup = ({ show, onHide, editStatus, onRefresh, vpnData }) => {
    const [vpnId, setVpnId] = useState('');
    const [vpnName, setVpnName] = useState('');
    const [vpnStatus, setVpnStatus] = useState(2);
    const [vpnType, setVpnType] = useState(2);
    const [vpnExServer, setVpnExServer] = useState(2);
    const [vpnDesc, setVpnDesc] = useState('');
    const [passName, setPassName] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [userPerm, setUserPerm] = useState(false);

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
      }, []);

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'vpnName') {
            setVpnName(value);

            if (value === '') {
                setPassName(false);
            } else {
                setPassName(true);
            }
        } else if (id === 'vpnDesc') {
            setVpnDesc(value); 
        } 
    };

    const handleTypeChange = (event, newType) => {
        if (newType !== null) {
          setVpnType(newType);
        }
    };

    const handleServerChange = (event, newServer) => {
        if (newServer !== null) {
            setVpnExServer(newServer);
        }
    };

    const style = useMemo(() => ({
        width: '450px', // 너비를 500px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const dataReset = () => {
        setVpnId('');
        setVpnName('');
        setVpnStatus(2);
        setVpnType(2);
        setVpnExServer(2);
        setVpnDesc('');
        setPassName(false);
    }

    const handleCancleButton = () => {
        dataReset();
        onHide();
    };

    const newData = () => {
        setVpnId(uuidv4());
        setVpnName('default');
        setVpnStatus(2);
        setVpnType(2);
        setVpnExServer(2);
        setVpnDesc('');
        setPassName(true);
    };

    const buildSendData = () => {
        return {
            id: vpnId,
            name: vpnName,
            status: Number(vpnStatus),
            type: Number(vpnType),
            excepted_server: Number(vpnExServer),
            description: vpnDesc,
        };
    };

    const handleButtonNewVPN = async () => {
        const sendData = buildSendData();
        console.log('sendData:', sendData);

        let cmdList = [];

        let cmd = CvtVpnGroup.getIpsecVpngCreateToBulkCmd(sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const handleButtonEditVPN = async () => {
        const sendData = buildSendData();
        console.log('sendData:', sendData);

        let cmdList = [];

        let cmd = CvtVpnGroup.getIpsecVpngModifyToBulkCmd(sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        dataReset();
        onHide();
        onRefresh();
    }

    useEffect(() => {
        if (show && editStatus === false) {
            console.log(editStatus);
            newData();
        }
    }, [show, editStatus]);

    useEffect(() => {
        if (show && editStatus === true) {
            console.log('vpnData:', vpnData);
            setVpnId(vpnData.id);
            setVpnName(vpnData.name);
            setVpnStatus(vpnData.status);
            setVpnType(vpnData.type);
            setVpnExServer(vpnData.excepted_server);
            setVpnDesc(vpnData.description);

            setPassName(true);
        }
    }, [show, editStatus, vpnData]);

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
            <Box
                sx={style}
                tabIndex={-1}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (ModalBulkCmd) return;
                    if (!userPerm) return;
                    if (!passName) return;
                    e.preventDefault();
                    if (editStatus === false) {
                        handleButtonNewVPN();
                    } else {
                        handleButtonEditVPN();
                    }
                }}
            >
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
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                            {   
                                userPerm === false ? 'VPN Gateway/Client Group Info' :
                                editStatus ? "Edit VPN Gateway/Client Group List" : 'New VPN Gateway/Client Group List'
                            }
                        </div>
                    </div>
                    <div style={{ padding: '16px 16px 0px 16px', overflowY: 'auto' }}>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '2px 0px 2px', fontSize:'14px' }}>
                            <div style={{ minWidth:'140px' }}>
                                Name
                            </div>
                            <TextField
                                id='vpnName'
                                autoComplete="off"
                                variant="standard"
                                fullWidth
                                value={vpnName || ''}
                                onChange={handleChange}
                                disabled={userPerm===false}
                                InputProps={{
                                    sx: {
                                        fontSize: '14px',
                                        '& .MuiInput-input': { // ← 변경
                                            padding: '8px 0px',
                                            color: 'rgba(0, 0, 0, 0.87)',
                                        },
                                        '&.Mui-disabled .MuiInput-input': {
                                            color: 'rgba(0, 0, 0, 0.87)',
                                            WebkitTextFillColor: 'rgba(0, 0, 0, 0.87)',
                                        },
                                    },
                                }}
                                sx={{
                                    // 언더라인 스타일
                                    '& .MuiInput-underline:before': {
                                        borderBottom: userPerm ? '1px solid #bdbdbd' : '1px dashed #bdbdbd',
                                    },
                                    '& .MuiInput-underline:after': {
                                        borderBottom: '2px solid #1976d2',
                                    },
                                    '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                        borderBottom: userPerm ? '2px solid rgba(0, 0, 0, 0.87)' : '1px dashed #bdbdbd',
                                    },
                                    '& .Mui-disabled': {
                                        cursor: 'not-allowed',
                                    },
                                }}
                            />
                        </Typography>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 2px', fontSize:'14px' }}>
                            <div style={{ minWidth:'140px' }}>
                                Type
                            </div>
                            <div style={{ flex: 1 }}>
                                <ToggleButtonGroup
                                    value={vpnType}
                                    exclusive
                                    onChange={handleTypeChange}
                                    aria-label="vpn type"
                                    sx={{
                                        '& .MuiToggleButton-root': {
                                            color: 'white',
                                            borderColor: 'teal',
                                            fontSize: '13px', // 텍스트 크기 직접 설정
                                            '&.Mui-selected': {
                                                backgroundColor: 'teal',
                                                color: 'white',
                                            },
                                            '&:not(.Mui-selected)': {
                                                backgroundColor: 'white',
                                                color: 'black',
                                            },
                                        },
                                    }}
                                >
                                    <ToggleButton value={1} aria-label="gateway" sx={{padding:'6px 10px', fontSize:'13px'}}>
                                        Gateway
                                    </ToggleButton>
                                    <ToggleButton value={2} aria-label="client" sx={{padding:'6px 10px', fontSize:'13px'}}>
                                        Client
                                    </ToggleButton>
                                </ToggleButtonGroup>
                            </div>
                        </Typography>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 2px', fontSize:'14px' }}>
                            <div style={{ minWidth:'140px' }}>
                                Excepted Server
                            </div>
                            <div style={{ flex: 1 }}>
                                <ToggleButtonGroup
                                    value={vpnExServer}
                                    exclusive
                                    onChange={handleServerChange}
                                    aria-label="vpn server"
                                    sx={{
                                        '& .MuiToggleButton-root': {
                                        color: 'white',
                                        borderColor: 'teal',
                                        '&.Mui-selected': {
                                            backgroundColor: 'teal',
                                            color: 'white',
                                        },
                                        '&:not(.Mui-selected)': {
                                            backgroundColor: 'white',
                                            color: 'black',
                                        },
                                        },
                                    }}
                                >
                                <ToggleButton value={1} aria-label="YES" sx={{padding:'6px 10px', fontSize:'13px'}}>
                                    YES
                                </ToggleButton>
                                <ToggleButton value={2} aria-label="NO" sx={{padding:'6px 10px', fontSize:'13px'}}>
                                    NO
                                </ToggleButton>
                                </ToggleButtonGroup>
                            </div>
                        </Typography>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 20px', fontSize:'14px' }}>
                            <div style={{ minWidth:'140px' }}>
                                Description
                            </div>
                            <TextField
                                id='vpnDesc'
                                autoComplete="off"
                                variant="standard"
                                fullWidth
                                value={vpnDesc || ''}
                                onChange={handleChange}
                                disabled={userPerm===false}
                                InputProps={{
                                    sx: {
                                        fontSize: '14px',
                                        '& .MuiInput-input': { // ← 변경
                                            padding: '8px 0px',
                                            color: 'rgba(0, 0, 0, 0.87)',
                                        },
                                        '&.Mui-disabled .MuiInput-input': {
                                            color: 'rgba(0, 0, 0, 0.87)',
                                            WebkitTextFillColor: 'rgba(0, 0, 0, 0.87)',
                                        },
                                    },
                                }}
                                sx={{
                                    // 언더라인 스타일
                                    '& .MuiInput-underline:before': {
                                        borderBottom: userPerm ? '1px solid #bdbdbd' : '1px dashed #bdbdbd',
                                    },
                                    '& .MuiInput-underline:after': {
                                        borderBottom: '2px solid #1976d2',
                                    },
                                    '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                        borderBottom: userPerm ? '2px solid rgba(0, 0, 0, 0.87)' : '1px dashed #bdbdbd',
                                    },
                                    '& .Mui-disabled': {
                                        cursor: 'not-allowed',
                                    },
                                }}
                            />
                        </Typography>
                    </div>
                    <Divider />
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                        {
                            userPerm && (
                            <>
                                {editStatus === false ? (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonNewVPN}
                                        disabled={!passName}
                                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                    ) : (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonEditVPN}
                                        disabled={!passName}
                                        sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                )}
                                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                            </>
                            )
                        }
                        <Button variant="contained" 
                            onClick={handleCancleButton} 
                            sx={{
                            marginLeft:'20px', 
                            color: userPerm === true ? 'inherit' : 'white', 
                            backgroundColor:userPerm === true ? '#FFFFFF' : '#171C61', 
                            '&:hover': { 
                                backgroundColor: userPerm === true ? '#E8E8E8' : '#383C77'
                            }}}
                            >
                            {userPerm === true ? '취소' : '확인'}
                        </Button>
                        
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default EditVPNGroup;