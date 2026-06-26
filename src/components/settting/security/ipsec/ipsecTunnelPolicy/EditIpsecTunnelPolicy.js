import { Box, Button, Divider, MenuItem, Modal, TextField, Typography } from '@mui/material';
import { getAllowSetting } from '../../../../../service/Service';
import * as OptionUtils from '../../Options'
import { v4 as uuidv4 } from 'uuid';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { SnackbarAlertContext } from '../../../../../actions/SnackbarAlert';
import * as CstDef from '../../../../../commons/CstDef';
import * as CvtIkeGw from '../../../../bulk_cmd/convert/ipsec/ConvertIkeGatewayCmd'; 
import * as CvtIpsecCrypto from '../../../../bulk_cmd/convert/ipsec/ConvertIpsecCryptoCmd';
import * as CvtVpnGroup from '../../../../bulk_cmd/convert/ipsec/ConvertIpsecVpnGroupCmd'; 
import * as CvtIpsecTunnelPolicy from '../../../../bulk_cmd/convert/ipsec/ConvertIpsecTunnelPolicyCmd';
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../../cards/SesstionError';
import { applyCmd } from '../../../../bulk_cmd/api/ApplyCmdList';


const EditIpsecTunnelPolicy = ({ show, onHide, editStatus, onRefresh, ipsecData }) => {
    const [ipsecId, setIpsecId] = useState('');
    const [ipsecName, setIpsecName] = useState('');
    const [protocolList, setProtocolList] = useState([]);
    const [ipsecProtocol, setIpsecProtocol] = useState('');
    const [gatewayList, setGatewayList] = useState([]);
    const [ipsecGwGroup, setIpsecGwGroup] = useState('');
    const [clientList, setClientList] = useState([]);
    const [ipsecClGroup, setIpsecClGroup] = useState('');
    const [gwProfileList, setGwProfileList] = useState([]);
    const [ikeGwProfile, setIkeGwProfile] = useState('');
    const [crtProfileList, setCrtProfileList] = useState([]);
    const [ipsecCrtProfile, setIpsecCrtProfile] = useState('');
    const [localAddress, setLocalAddress] = useState('');
    const [remoteAddress, setRemoteAddress] = useState('');
    const [ipsecDesc, setIpsecDesc] = useState('');

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [passName, setPassName] = useState(false);
    const [passGroup, setPassGroup] = useState(false);

    const [userPerm, setUserPerm] = useState(false);

    const [errorModal, setErrorModal] = useState(false); // 에러 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
      }, []);
    
    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'ipsecName') {
            setIpsecName(value);

            if (value === '') {
                setPassName(false);
            } else {
                setPassName(true);
            }
        } else if (id === 'localAddress') {
            setLocalAddress(value);
        } else if (id === 'remoteAddress') {
            setRemoteAddress(value);
        } else if (id === 'ipsecDesc') {
            setIpsecDesc(value); 
        }
    };

    const handleChangeProtocol = (event) => {
        setIpsecProtocol(event.target.value);
    }

    const handleChangeGateway = (event) => {
        setIpsecGwGroup(event.target.value);
    }

    const handleChangeClient = (event) => {
        setIpsecClGroup(event.target.value);
    }

    const handleChangeGwProfile = (event) => {
        setIkeGwProfile(event.target.value);
    }

    const handleChangeCrtProfile = (event) => {
        setIpsecCrtProfile(event.target.value);
    }

    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const dataReset = () => {
        setIpsecId('');
        setIpsecName('');
        setIpsecProtocol('');
        setIpsecGwGroup('');
        setIpsecClGroup('');
        setLocalAddress('');
        setIkeGwProfile('');
        setIpsecDesc('');
        setPassName(false);
        setPassGroup(false);
    }

    const handleCancleButton = () => {
        dataReset();
        onHide();
    };

    const enableButton = () => {
        return (
            ipsecGwGroup !== '' &&
            ipsecClGroup !== '' &&
            ikeGwProfile !== '' &&
            ipsecCrtProfile !== ''
        );
    };

    const getVpnGwGroup = async () => {
        let cmd =  CvtVpnGroup.getIpsecVpngShowAllToBulkCmd()
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            let recvData = ret.data;
            let gatewayGroup = [];

            if (recvData.vpn_group_all !== null) {
                gatewayGroup = recvData.vpn_group_all.filter((item) => item.type === 1).map((item) => {
                    return { id: item.id, name: item.name };
                });

                setGatewayList(gatewayGroup);
            } else {
                // vpn_group_gateway_all이 null인 경우 처리
                if (editStatus === true && ipsecData.vpn_gateway_group) {
                    setGatewayList([{
                        id: ipsecData.vpn_gateway_group.id,
                        name: ipsecData.vpn_gateway_group.name,
                    }]);
                } else {
                    setGatewayList([]);
                }
            }

            // editStatus가 true인 경우 ipsecData에서 기본 선택값 설정
            if (editStatus === true && ipsecData.vpn_gateway_group) {
                setIpsecGwGroup(ipsecData.vpn_gateway_group.name);
            } else {
                setIpsecGwGroup(''); // editStatus가 false인 경우 기본값
            }
        }
    }

    const getVpnClientGroup = async () => {
        let cmd =  CvtVpnGroup.getIpsecVpngShowAllToBulkCmd()
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            let recvData = ret.data;
            let clientGroup = [];

            if (recvData.vpn_group_all !== null) {
                clientGroup = recvData.vpn_group_all.filter((item) => item.type === 2).map((item) => {
                    return { id: item.id, name: item.name };
                });

                setClientList(clientGroup);
            } else {
                // vpn_group_gateway_all이 null인 경우 처리
                if (editStatus === true && ipsecData.vpn_client_group) {
                    setClientList([{
                        id: ipsecData.vpn_client_group.id,
                        name: ipsecData.vpn_client_group.name,
                    }]);
                } else {
                    setClientList([]);
                }
            }

            // editStatus가 true인 경우 ipsecData에서 기본 선택값 설정
            if (editStatus === true && ipsecData.vpn_client_group) {
                setIpsecClGroup(ipsecData.vpn_client_group.name);
            } else {
                setIpsecClGroup(''); // editStatus가 false인 경우 기본값
            }
        }
    };

    const getIkeGwProfile = async () => {
        let cmd =  CvtIkeGw.getIkeGwShowAllToBulkCmd()
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        console.log('getIkeGwProfile:', ret.data);

        if (ret.data === null || ret.data.ike_gateway_profile_list === null) {
            setGwProfileList([]);
        } else {
            const ikeGwGroup = ret.data.ike_gateway_profile_list.map((item) => {
                return { id: item.ike_gateway_profile.id, name: item.ike_gateway_profile.name };
            });
            setGwProfileList(ikeGwGroup);
        }
    }

    const getIpsecCryptoProfiles = async () => {
        let cmd = CvtIpsecCrypto.getIpsecCryptoShowAllToBulkCmd()
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        console.log('getIpsecCryptoProfiles:', ret.data);

        if (ret.data === null || ret.data.ipsec_crypto_profile_all === null) {
            setCrtProfileList([]);
        } else {
            const ipsecCryptoProfiles = ret.data.ipsec_crypto_profile_all.map((item) => {
                return { id: item.id, name: item.name };
            });
            setCrtProfileList(ipsecCryptoProfiles);
        }
    }

    const buildSendData = () => {
        return {
            id: ipsecId,
            name: ipsecName,
            ipsec_protocol : protocolList.find(item => item.name === ipsecProtocol).id,
            vpn_gateway_group_id : gatewayList.find(item => item.name === ipsecGwGroup).id,
            local_address_type : OptionUtils.getValueForTypeOfIpAddr(localAddress),
            vpn_client_group_id : clientList.find(item => item.name === ipsecClGroup).id,
            remote_address_type : OptionUtils.getValueForTypeOfIpAddr(remoteAddress),
            ike_gateway_profile_id : gwProfileList.find(item => item.name === ikeGwProfile).id,
            ipsec_crypto_profile_id : crtProfileList.find(item => item.name === ipsecCrtProfile).id,
            description: ipsecDesc
        };
    };

    const handleButtonNewIpsec = async () => {
        const sendData = buildSendData();
        console.log('sendData:', sendData);

        let cmdList = [];
        let cmd = CvtIpsecTunnelPolicy.getIpsecTunnelPolicyCreateToBulkCmd(sendData);
        
        cmdList.push(cmd);
        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const handleButtonEditIpsec = async () => {
        const sendData = buildSendData();
        console.log('sendData:', sendData);

        let cmdList = [];
        let cmd = CvtIpsecTunnelPolicy.getIpsecTunnelPolicyModifyToBulkCmd(sendData);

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
        if( show ) {
            const protocols = OptionUtils.getIPSECProtocolArray();
            setProtocolList(protocols);
        }
    }, [show]);

    useEffect(() => {
        if (show && editStatus === false) {
            console.log(editStatus);
            getVpnGwGroup();
            getVpnClientGroup();
            getIkeGwProfile();
            getIpsecCryptoProfiles();

            setIpsecId(uuidv4());
            setIpsecName('default');
            setIpsecProtocol('');
            setIpsecGwGroup('');
            setLocalAddress(OptionUtils.getTypeOfIpAddr(1));
            setIpsecClGroup('');
            setRemoteAddress(OptionUtils.getTypeOfIpAddr(1));
            setIkeGwProfile('');
            setIpsecCrtProfile('');
            setIpsecDesc('');

            setPassName(true);
        }
    }, [show, editStatus]);

    useEffect(() => {
        const fetchData = async () => {
            if (show && editStatus === true) {
                console.log('ipsecData:', ipsecData);
    
                // 비동기 함수 호출을 병렬로 실행하고, 모두 완료될 때까지 기다림
                await Promise.all([
                    getVpnGwGroup(),
                    getVpnClientGroup(),
                    getIkeGwProfile(),
                    getIpsecCryptoProfiles()
                ]);
    
                // 모든 비동기 함수가 완료된 후 상태 설정
                setIpsecId(ipsecData.id);
                setIpsecName(ipsecData.name);
                setIpsecProtocol(ipsecData.ipsec_protocol.name);
                setIpsecGwGroup(ipsecData.vpn_gateway_group.name);
                setLocalAddress(OptionUtils.getTypeOfIpAddr(ipsecData.local_address_type));
                setIpsecClGroup(ipsecData.vpn_client_group.name);
                setRemoteAddress(OptionUtils.getTypeOfIpAddr(ipsecData.remote_address_type));
                setIkeGwProfile(ipsecData.ike_gateway_profile.name);
                setIpsecCrtProfile(ipsecData.ipsec_crypto_profile.name);
                setIpsecDesc(ipsecData.description);
    
                setPassName(true);
                setPassGroup(true);
            }
        };
    
        fetchData();
    }, [show, editStatus, ipsecData]);

    useEffect(() => {
        if (show) {
            console.log('IpsecGwGroup:', ipsecGwGroup);
            console.log('IpsecClGroup:', ipsecClGroup);
        }
    }
    , [show, ipsecGwGroup]);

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
                    if (ModalBulkCmd || errorModal) return;
                    if (!userPerm) return;
                    if (editStatus === false) {
                        if (passName && enableButton()) {
                            e.preventDefault();
                            handleButtonNewIpsec();
                        }
                    } else {
                        if (passName && passGroup) {
                            e.preventDefault();
                            handleButtonEditIpsec();
                        }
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
                                userPerm === false ? 'IPSsec Tunnel Policy Info' :
                                editStatus ? "Edit IPSsec Tunnel Policy" : 'New IPSec Tunnel Policy'
                            }
                        </div>
                    </div>
                    <div style={{ padding: '16px 16px 0px 16px', overflowY: 'auto' }}>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '2px 0px 2px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                Name
                            </div>
                            <TextField
                                id='ipsecName'
                                autoComplete="off"
                                variant="standard"
                                fullWidth
                                value={ipsecName || ''}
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
                            <div style={{ width:'300px' }}>
                                IPSEC Protocol
                            </div>
                            <TextField
                                id='ipsecProtocol'
                                autoComplete="off"
                                select
                                variant="standard"
                                fullWidth
                                value={ipsecProtocol || ''}
                                onChange={handleChangeProtocol}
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
                            >
                                {protocolList.map((option) => (
                                    <MenuItem sx={{
                                        fontSize:'15px',
                                        padding: '10px 16px'
                                        }} key={option.id} value={option.name}>
                                        {option.name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Typography>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 2px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                VPN Gateway Group
                            </div>
                            <TextField
                                id='ipsecGwGroup'
                                autoComplete="off"
                                select
                                variant="standard"
                                fullWidth
                                value={ipsecGwGroup || ''}
                                onChange={handleChangeGateway}
                                disabled={userPerm===false || gatewayList.length === 0 }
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
                            >
                                {gatewayList.map((option) => (
                                    <MenuItem sx={{
                                        fontSize:'15px',
                                        padding: '10px 16px'
                                        }} key={option.id} value={option.name}
                                        >
                                        {option.name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Typography>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 2px', fontSize:'14px' }}>
                            <div style={{ width:'215px' }}></div>
                            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                <div style={{ width:'150px' }}>
                                    Local Address
                                </div>
                                <TextField
                                    id='localAddress'
                                    autoComplete="off"
                                    variant="outlined"
                                    value={localAddress || ''}
                                    onChange={handleChange}
                                    disabled
                                    InputProps={{
                                        sx: {
                                            width: '250px',
                                            fontSize: '14px',
                                            '& .MuiOutlinedInput-input': {
                                                padding: '10px 14px',
                                                cursor: 'not-allowed',
                                            },
                                            '& fieldset': {
                                                borderColor: userPerm ? '#bdbdbd' : '#bdbdbd', // userPerm에 따라 보더 스타일 적용
                                                borderStyle: userPerm ? 'solid' : 'dashed', // userPerm에 따라 보더 스타일 적용
                                            },
                                        },
                                    }}
                                />
                            </div>
                        </Typography>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 20px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                VPN Client Group
                            </div>
                            <TextField
                                id='ipsecClGroup'
                                autoComplete="off"
                                select
                                variant="standard"
                                fullWidth
                                value={ipsecClGroup || ''}
                                onChange={handleChangeClient}
                                disabled={userPerm===false || clientList.length === 0 }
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
                            >
                                {clientList.map((option) => (
                                    <MenuItem sx={{
                                        fontSize:'14px',
                                        padding: '10px 16px'
                                        }} key={option.id} value={option.name}  
                                    >
                                        {option.name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Typography>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 20px', fontSize:'14px' }}>
                            <div style={{ width:'215px' }}></div>
                            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                <div style={{ width:'150px' }}>
                                    Remote Address
                                </div>
                                <TextField
                                    id='remoteAddress'
                                    autoComplete="off"
                                    variant="outlined"
                                    value={remoteAddress || ''}
                                    onChange={handleChange}
                                    disabled
                                    InputProps={{
                                        sx: {
                                            width: '250px',
                                            fontSize: '14px',
                                            '& .MuiOutlinedInput-input': {
                                                padding: '10px 14px',
                                                cursor: 'not-allowed',
                                            },
                                            '& fieldset': {
                                                borderColor: userPerm ? '#bdbdbd' : '#bdbdbd', // userPerm에 따라 보더 스타일 적용
                                                borderStyle: userPerm ? 'solid' : 'dashed', // userPerm에 따라 보더 스타일 적용
                                            },
                                        },
                                    }}
                                />
                            </div>
                        </Typography>
                        <div style={{ height: '0.5px', backgroundColor: '#cccccc', width: '100%' }}></div>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 2px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                IKE Gateway Profile
                            </div>
                            <TextField
                                id='ikeGwProfile'
                                autoComplete="off"
                                select
                                variant="standard"
                                fullWidth
                                value={ ikeGwProfile || ''}
                                onChange={handleChangeGwProfile}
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
                            >
                                {gwProfileList.map((option) => (
                                    <MenuItem sx={{
                                        fontSize:'14px',
                                        padding: '10px 16px'
                                        }} key={option.id} value={option.name}>
                                        {option.name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Typography>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 20px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                IPSec Crypto Profile
                            </div>
                            <TextField
                                id='ipsecCrtProfile'
                                autoComplete="off"
                                select
                                variant="standard"
                                fullWidth
                                value={ipsecCrtProfile || ''}
                                onChange={handleChangeCrtProfile}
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
                            >
                                {crtProfileList.map((option) => (
                                    <MenuItem sx={{
                                        fontSize:'14px',
                                        padding: '10px 16px'
                                        }} key={option.id} value={option.name}>
                                        {option.name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Typography>
                        <div style={{ height: '0.5px', backgroundColor: '#cccccc', width: '100%' }}></div>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 20px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                Description
                            </div>
                            <TextField
                                id='ipsecDesc'
                                autoComplete="off"
                                variant="standard"
                                fullWidth
                                value={ipsecDesc || ''}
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
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px'}}>
                        {
                            userPerm && (
                            <>
                                {editStatus === false ? (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonNewIpsec}
                                        disabled={!passName || !enableButton()}
                                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                    ) : (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonEditIpsec}
                                        disabled={!passName || !passGroup}
                                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                )}
                                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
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

export default EditIpsecTunnelPolicy;