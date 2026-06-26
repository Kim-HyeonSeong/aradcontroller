import { Button, Card, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Divider, MenuItem, TextField } from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress } from '@mui/material';
import * as CstDef from '../../../commons/CstDef';
import * as CvtSgw from '../../bulk_cmd/convert/sgw/ConvertSgwCmd';
import * as CvtSysSetCmd from '../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import WarningIcon from '@mui/icons-material/Warning';
import { EventSourcePolyfill, } from 'event-source-polyfill';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import { getBaseURL } from "../../../api/Axios";


const API_URL = `${getBaseURL()}/api/v1/sgw`;

const headCells = [
    {
        id: 'GtwNm',
        label: 'Name',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'GatewayIp',
        label: 'IP',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'DeviceID',
        label: 'Device ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'Register',
        label: 'Register',
        numeric: false,
        disablePadding: true,
    },
];


const SGWSearch = () => {
    const [initData, setInitData] = useState([]);
    const [sysValue, setSysValue] = useState('');
    const [startSearch, setStartSearch] = useState(false);
    const [searchData, setSearchData] = useState([]);
    const [loadingProcess, setLoadingProcess] = useState(false);
    const [selectedSgw, setSelectedSgw] = useState(null);
    const [regSgwCard, setRegSgwCard] = useState(false);
    const [sendData, setSendData] = useState({});

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const sseRef = useRef(null);

    const regSgw = (data) => {
        setRegSgwCard(true);
        setSelectedSgw(data);
    };

    const buildSendData = () => {
        let vr_list = [];
        setSendData({
            gtw: {
                gtw_id: null,
                gtw_nm: selectedSgw.gtw_nm,
                device_id: selectedSgw.device_id,
                gateway_ip: selectedSgw.gateway_ip,
                digest: null,
            },
            vr_list: vr_list,
        });
    };

    const regSgwDevice = async () => {
        buildSendData();
        console.log(sendData);
        await sendRegSgwDevice();
    };

    const handleChange = (event) => {
        setSysValue(event.target.value);
    };

    const getControllerInterface = async () => {
        let cmd = CvtSysSetCmd.getSysSetShowIntfToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateShowData(ret.data);
    };

    const updateShowData = async (recvData) => {
        let initData = [];

        if (recvData === null) {
            return;
        }

        for (let item of recvData) {
            let label = '';
            let disable;
            if (item.address === '') {
                label = String(item.name);
                disable = true;
            } else {
                label = String(item.name) + '(IP:' + String(item.address) + ')';
                disable = false;
            }
            
            let intf = {
                label: label,
                value: item.name,
                disable: disable,
            }
            initData.push(intf);
        }

        setInitData(initData);
    }

    const sendRegSgwDevice = async () => {
        buildSendData();
        console.log(sendData);

        let cmdList = [];

        let cmd = CvtSgw.getSgwLookupRegToBulkCmd(sendData);
        cmdList.push(cmd);

        setModalBulkCmd(true);
        setCmdData(cmdList);
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
    }

    const setupSSE = () => {
        const EventSource = EventSourcePolyfill || window.EventSource;
      
        sseRef.current = new EventSource(`${API_URL}/discovery/${sysValue}`, {
            headers: {
                Authorization: `Bearer ${sessionStorage.getItem('access_token')}`,
            },
            withCredentials: true,
            heartbeatTimeout: 40000,  // 40초 동안 메시지 없을 때 타임아웃
        });
      
        // SSE 연결이 성공했을 때 호출
        sseRef.current.onopen = function () {
            setTimeout(() => {
            console.log('SSE connection success');
            }, 40000);  // 40초 뒤에 로그 출력
        };

        // SSE 오류 발생 시 호출
        sseRef.current.onerror = function (error) {
            setTimeout(() => {
            console.error('SSE connection error:', error);
            }, 40000);  // 40초 뒤에 로그 출력
        };

        // 기본 메시지 수신 핸들러
        sseRef.current.onmessage = function (event) {
            setTimeout(() => {
            console.log('onmessage:', event);
            }, 40000);  // 40초 뒤에 로그 출력
        };
      
        // 사용자 정의 이벤트 핸들러 (예: 'sgw_info' 이벤트 수신)
        sseRef.current.addEventListener('sgw_info', function (event) {
            console.log('sgw_info event received:', event);
            const recvData = JSON.parse(event.data);
        
            // 상태 업데이트를 비동기적으로 처리
            setTimeout(() => {
                setSearchData((prevData) => {
                    const updatedData = [
                        ...prevData,
                        {
                        id: prevData.length + 1,
                        gtw_nm: recvData.gtw_nm,
                        gateway_ip: recvData.gateway_ip,
                        device_id: recvData.device_id,
                        },
                    ];

                    console.log('Updated data with delay:', updatedData);
                    return updatedData;
                });
            }, 2500);
        });
    };
      

    const startSearchFunction = () => {
        if (sseRef.current != null) {
            sseRef.current.close();
            sseRef.current = null;
        }
        setupSSE();
        setStartSearch(true);
        setLoadingProcess(true);
        // 검색 중지 기능을 추가로 설정합니다.
        setTimeout(() => {
            stopSearchFunction();
        }, 30000); // 30초 후 검색 중지
    };

    const stopSearchFunction = () => {
        if (sseRef.current != null) {
            sseRef.current.close();
            sseRef.current = null;
        }
        setStartSearch(false);
        setLoadingProcess(false);
    };

    const handleSearchButton = () => {
        if (startSearch) {
            stopSearchFunction();
        } else {
            startSearchFunction();
        }
        setStartSearch(!startSearch);
    };

    // useEffect(() => {
    //     if (initData.length > 0) {
    //         console.log('initData :', initData);
    //     }
    // }, [initData]);

    useEffect(() => {
        return () => {
            if (sseRef.current) {
                sseRef.current.close();
                sseRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        getControllerInterface();
    }, []);

    return (
        <div style={{ height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Card style={{margin:'10px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden'}}>
                <div style={{justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <div style={{fontSize:'25px', fontWeight:'bold', margin:'15px 15px 5px 15px', color:'#42A5F5'}}>SGW 찾기</div>
                    </div>
                </div>
                <div style={{width:'auto', display:'flex', justifyContent:'left', alignItems:'center', margin:'0px 10px'}}>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center', margin:'20px 0px 10px'}}>
                        <TextField
                            id='sgw'
                            select
                            variant="standard"
                            style={{ width: 'auto', minWidth: '250px' }} 
                            value={sysValue}
                            onChange={handleChange}
                            InputProps={{
                            style: {
                                color: 'inherit', // 글씨 색상을 동일하게 유지
                                opacity: 1, // opacity를 1로 설정하여 색상을 유지
                                WebkitTextFillColor: 'inherit', // 특정 브라우저에서 글씨 색상 유지
                                fontSize: '15px',
                            }
                            }}
                            sx={{
                            '& .MuiOutlinedInput-input': {
                                padding: '8px'
                            },
                            '& .MuiOutlinedInput-notchedOutline': {
                                padding: '0',
                                border: '1px solid #bdbdbd', 
                            },
                            '& .Mui-disabled': {
                                color: 'inherit', // disabled 상태에서도 글씨 색상 유지
                                opacity: 1, // disabled 상태에서도 글씨의 불투명도 유지
                                WebkitTextFillColor: 'inherit', // Webkit 브라우저에서 글씨 색상 유지
                                cursor: 'not-allowed',
                            }
                            }}
                        >
                            {initData.map((option) => (
                                <MenuItem 
                                    sx={{
                                    fontSize: '15px',
                                    cursor: option.disable ? 'not-allowed' : 'pointer',
                                    }}
                                    key={option.value} 
                                    value={option.value} 
                                    disabled={option.disable}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </TextField>
                        <Button 
                            variant="contained" 
                            onClick={handleSearchButton} 
                            sx={{
                                color:'white', 
                                background:'#3F51B5',
                                padding: '4px 8px',
                                '&:hover': { 
                                    backgroundColor: '#5A6ABE'
                                },
                                margin: '0px 10px',
                            }}
                            disabled={sysValue === '' ? true : false}
                        >
                            {
                                startSearch ? '중지' : '탐색 시작'
                            }
                        </Button>
                    </div>
                </div>
                <Divider sx={{marginTop:'10px'}}/>
                <TableContainer sx={{ flex: 1, overflowY: 'auto' }}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                {headCells.map((headCell) => (
                                    <TableCell
                                        key={headCell.id}
                                        sx={{
                                            padding: '2px 10px',
                                            fontSize: '13px',
                                            minWidth: headCell.id === 'GtwNm' || headCell.id === 'GatewayIp' ? '200px' : 'auto',
                                            width: headCell.id === 'GtwNm' || headCell.id === 'GatewayIp' ? '200px' : '50%',
                                        }}
                                    >
                                        {headCell.label}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {searchData.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} style={{ textAlign: 'center', position: 'relative', borderBottom: 'none' }}>
                                        {loadingProcess ? (
                                            <>
                                                <CircularProgress size={200} style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%, -50%)', opacity: 0.5  }} />
                                                <div style={{ display: 'flex', justifyContent: 'left', alignContent: 'center' , opacity: 0.5 }}>
                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                </div>
                                            </>
                                        ) : (
                                            <div style={{ display: 'flex', justifyContent: 'left', alignContent: 'center'}}>
                                                <WarningIcon /> &nbsp;&nbsp;No data available
                                            </div>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                <>
                                    {searchData.map((row, index) => (
                                        <TableRow
                                            key={index}
                                            hover
                                            tabIndex={-1}
                                        >
                                            <TableCell key={row.id} sx={{ padding: '2px 10px', fontSize: '12px', width: '200px' }}>
                                                {row.gtw_nm}
                                            </TableCell>
                                            <TableCell sx={{ padding: '2px 10px', fontSize: '12px', width: '200px' }}>
                                                {row.gateway_ip}
                                            </TableCell>
                                            <TableCell sx={{ padding: '2px 10px', fontSize: '12px', width: '50%' }}>
                                                {row.device_id.replace('000000000000000000000000', '')}
                                            </TableCell>
                                            <TableCell sx={{ padding: '2px 10px', fontSize: '12px', width: '50%' }}>
                                                {row.gtw_intf_name}
                                            </TableCell>
                                            <TableCell sx={{ padding: '2px 10px', fontSize: '12px', width: '50%' }}>
                                                <Button
                                                    variant="contained"
                                                    color="primary"
                                                    size="small"
                                                    style={{ width: '50px' }}
                                                    onClick={() => regSgw(row)}
                                                >
                                                    Register
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {loadingProcess && (
                                        <TableRow>
                                            <TableCell colSpan={4} style={{ textAlign: 'center', height: '200px', position: 'relative' }}>
                                                <CircularProgress size={200} style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%, -50%)', opacity: 0.5  }} />
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <Dialog open={regSgwCard} onClose={() => setRegSgwCard(false)}>
                    <DialogTitle>안내</DialogTitle>
                    <DialogContent>
                        <DialogContentText>
                            SGW 등록 후 가상네트워크(VN) 목록은 추가해야 합니다.
                        </DialogContentText>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={regSgwDevice} color="primary">
                            확인
                        </Button>
                    </DialogActions>
                </Dialog>
            </Card>

            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
        </div>
    );
};

export default SGWSearch;