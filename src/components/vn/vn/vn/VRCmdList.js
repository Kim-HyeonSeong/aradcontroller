import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Box, Typography, Button, Card, CardContent, FormControl, OutlinedInput, FormHelperText, InputAdornment, alpha } from '@mui/material';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, IconButton, TextField, styled } from '@mui/material';
import { api } from '../../../../api/Axios';

const API_VR_URL = '/api/v1/vr';
const API_SGW_URL = '/api/v1/sgw';
const API_VNG_URL = '/api/v1/vr_group';

const headCells = [
    {
        id: 'num',
        label: '순서',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'category',
        label: '카테고리',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'detail',
        label: '내용',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'result',
        label: '결과',
        numeric: false,
        disablePadding: true,
    },
    {
        id: '메시지',
        label: 'message',
        numeric: false,
        disablePadding: true,
    },
]

const VRCmdList = ({show, onHide, VNData, SGWData, VNGData, NEWVNGData, onRefresh }) => {
    const [VNDataState, setVNDataState] = useState(null);
    const [SGWDataState, setSGWDataState] = useState(null);
    const [VNGDataState, setVNGDataState] = useState([]);
    const [NewVNGDataState, setNewVNGDataState] = useState(null);

    const [ResultVNState, setResultVNState] = useState('');
    const [ResultSGWState, setResultSGWState] = useState('');
    const [ResultVNGState, setResultVNGState] = useState([]);
    const [ResultCreateVNGState, setResultCreateVNGState] = useState('');

    const [MessageVNState, setMessageVNState] = useState('');
    const [MessageSGWState, setMessageSGWState] = useState('');
    const [MessageVNGState, setMessageVNGState] = useState([]);

    const [passAll, setPassAll] = useState(false);
    const [passRollback, setPassRollback] = useState(false);
    const [rollback, setRollback] = useState(false);

    const [VNContentState, setVNContentState] = useState('생성');
    const [SGWContentState, setSGWContentState] = useState('MAP');
    const [NEWVNGContentState, setNEWVNGContentState] = useState('생성');
    const [VNGContentState, setVNGContentState] = useState('');

    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    // 상태 업데이트 함수
    const updateResultVNGState = (index, result) => {
        setResultVNGState(prevState => {
            const newState = [...prevState];
            newState[index] = result;
            return newState;
        });
    };

    // const updateMessageVNGState = (index, status) => {
    //     setMessageVNGState(prevState => {
    //         const newState = [...prevState];
    //         newState[index] = status;
    //         return newState;
    //     });
    // };

    useEffect(() => {
        if (show) {
            if (VNData) {
                setVNDataState(VNData);
            }
            if (SGWData) {
                setSGWDataState(SGWData);
            }
            if (VNGData && !NEWVNGData) {
                setVNGDataState(VNGData);
            }
            if (NEWVNGData) {
                setNewVNGDataState(NEWVNGData);
            }
        }
    }, [show, VNData, SGWData, VNGData, NEWVNGData]);

    useEffect(() => {
        if (show && NEWVNGData) {
            console.log('NEWVNGData:', NEWVNGData);
        }
    }, [show, NEWVNGData]);

    useEffect(() => {
        if (show && VNDataState) {
            console.log('VNData:', VNDataState);
        }
    }, [show, VNDataState]);

    useEffect(() => {
        if (show && SGWDataState) {
            console.log('SGWData:', SGWDataState);
        }
    }, [show, SGWDataState]);

    useEffect(() => {
        if (show && VNGDataState.length > 0) {
            console.log('VNGData:', VNGDataState);
        }
    }, [show, VNGDataState]);

    useEffect(() => {
        if (show && NewVNGDataState) {
            console.log('NEW VNGData:', NewVNGDataState);
        }
    }, [show, NewVNGDataState]);

    const resetState = () => {
        setVNDataState(null); 
        setSGWDataState(null);
        setVNGDataState([]); 
        setNewVNGDataState(null); 
        setResultVNState(''); 
        setResultSGWState(''); 
        setResultVNGState([]); 
        setResultCreateVNGState(''); 
        setMessageVNState(''); 
        setMessageSGWState(''); 
        setMessageVNGState([]); 
        setPassRollback(false); 
        setPassAll(false);
    }

    const handleCancleButton = () => {
        resetState();
        onHide();
        if (typeof onRefresh === 'function') onRefresh();
    }

    const handleCloseNEWVN = () => {
        resetState();
        onHide();
        if (typeof onRefresh === 'function') onRefresh();
    }

    useEffect(() => {
        if (show) {
            console.log('ResultVNState:', ResultVNState);
            console.log('ResultSGWState:', ResultSGWState);
            console.log('ResultVNGState:', ResultVNGState);
            console.log('ResultCreateVNGState:', ResultCreateVNGState);
        }
    }, [show, ResultVNState, ResultSGWState, ResultVNGState, ResultCreateVNGState]);

    // 각 비동기 함수의 반환값을 true 또는 false로 수정하여 성공 여부를 반환
    const newVN = async () => {
        try {
            const VNDataStateWithGtw = {
                ...VNDataState,
                gtw: {
                    id: SGWDataState.gtw.gtw_id,
                    name: SGWDataState.gtw.gtw_nm
                }
            };
            const response1 = await api.post(API_VR_URL + '/', VNDataStateWithGtw);
            if (response1.data) {
                console.log(response1.data);
                setResultVNState('Success');
                return true;
            } else {
                console.log('Failed to set VR data');
                setResultVNState('Fail');
                return false;
            }
        } catch (error) {
            setResultVNState('Fail');
            console.log('Error setting VR data:', error);
            return false;
        }
    };

    const mappingSGW = async () => {
        try {
            const postSGWData = {
                gtw: SGWDataState.gtw,
                vr_list: [
                    ...SGWDataState.vr_list,
                    {
                        id: VNDataState.vr.id,
                        name: VNDataState.vr.name
                    }
                ]
            };
            console.log('Sending data:', postSGWData);
            const response2 = await api.put(
                API_SGW_URL +'/id/'+String(SGWDataState.gtw.gtw_id), // /id/ 부분 제거
                postSGWData
            );
            console.log('Response:', response2); // 응답 전체 출력
            if (response2.data) {
                console.log(response2.data);
                setResultSGWState('Success');
                return true;
            } else {
                console.log('Failed to set SGW data');
                setResultSGWState('Fail');
                return false;
            }
        } catch (error) {
            setResultSGWState('Fail');
            console.log('Error setting SGW data:', error);
            return false;
        }
    };

    const newVNG = async () => {
        try {
            const postVNGData = {
                id: NewVNGDataState.id,
                label: NewVNGDataState.name,
                parent_id: 0,
            };
            const response3 = await api.post(
                API_VNG_URL+'/',
                postVNGData
            );
            if (response3.data) {
                console.log(response3.data);
                setResultCreateVNGState('Success');
                return true;
            } else {
                console.log('Failed to set VNG data');
                setResultCreateVNGState('Fail');
                return false;
            }
        } catch (error) {
            setResultCreateVNGState('Fail');
            console.log('Error setting VNG data:', error);
            return false;
        }
    };

    const mappingVNG = async () => {
        try {
            if (VNGDataState.length > 0) {
                for (let i = 0; i < VNGDataState.length; i++) {
                    const postVNData = {
                        vr_ids: [String(VNDataState.vr.id)]
                    };
                    try {
                        const response3 = await api.put(API_VNG_URL+'/'+Number(VNGDataState[i].id)+'/vrs', postVNData);
                        if (response3.data) {
                            console.log(response3.data);
                            updateResultVNGState(i, 'Success');
                        } else {
                            console.log('Failed to set VNG data');
                            updateResultVNGState(i, 'Fail');
                            return false;
                        }
                    } catch (error) {
                        console.log('Error setting VNG data for VNGDataState index:', i, error);
                        updateResultVNGState(i, 'Fail');
                        return false;
                    }
                }
            } else {
                const postVNData = {
                    vr_ids: [String(VNDataState.vr.id)]
                };
                try {
                    const response3 = await api.put(
                        API_VNG_URL+'/'+Number(NewVNGDataState.id)+'/vrs',
                        postVNData
                    );
                    if (response3.data) {
                        console.log(response3.data);
                        updateResultVNGState(0, 'Success');
                        return true;
                    } else {
                        console.log('Failed to set VNG data');
                        updateResultVNGState(0, 'Fail');
                        return false;
                    }
                } catch (error) {
                    console.log('Error setting VNG data for NewVNGDataState:', error);
                    updateResultVNGState(0, 'Fail');
                    return false;
                }
            }
            return true;
        } catch (error) {
            console.log('Error setting VNG data:', error);
            return false;
        }
    };

    const handleButtonNEWVN = async () => {
        // 1. newVN
        const newVNResult = await newVN();
        if (!newVNResult) {
            setPassRollback(true);
            return;
        }
    
        // 2. mappingSGW
        const mappingSGWResult = await mappingSGW();
        if (!mappingSGWResult) {
            setPassRollback(true);
            return;
        }
    
        // 3. 조건에 따라 newVNG 호출
        if (NEWVNGData) {
            const newVNGResult = await newVNG();
            if (!newVNGResult) {
                setPassRollback(true);
                return;
            }
        }
        
        if (VNGDataState.length > 0 || NewVNGDataState) {
            // 4. 마지막으로 mappingVNG 호출
            const mappingVNGResult = await mappingVNG();
            if (!mappingVNGResult) {
                setPassRollback(true);
                return;
            }
        }
    
        setPassAll(true);
    };

    // const handleButtonNEWVN = async () => {
    //     setPassRollback(true);

    //         try {
    //             const VNDataStateWithGtw = {
    //                 ...VNDataState, // 기존의 VNDataState를 그대로 복사
    //                 gtw: {
    //                   id: SGWDataState.gtw.gtw_id,
    //                   name: SGWDataState.gtw.gtw_nm
    //                 }
    //             };
    //             const response1 = await api.post(API_VR_URL+'/', VNDataStateWithGtw);
    //             if (response1.data) {
    //                 console.log(response1.data);
    //                 setResultVNState('Success');
    //             } else {
    //                 console.log('Failed to set VR data');
    //                 setResultVNState('Fail');
    //                 return false;
    //             }
    //         } catch (error) {
    //             setResultVNState('Fail');
    //             console.log('Error setting VR data:', error);
    //             return false;
    //         }

    //         try {
    //             const postSGWData = {
    //                 gtw: SGWDataState.gtw, // 기존 gtw 정보 그대로 사용
    //                 vr_list: [
    //                     ...SGWDataState.vr_list, // 기존 vr_list 그대로 유지
    //                     { // 새로운 데이터 추가
    //                         id: VNDataState.vr.id,
    //                         name: VNDataState.vr.name
    //                     }
    //                 ]
    //             };
    //             console.log('Sending data:', postSGWData); // 전송하는 데이터 콘솔에 출력
    //             const response2 = await api.put(
    //                 API_SGW_URL+'/id/'+String(SGWDataState.gtw.gtw_id),
    //                 postSGWData
    //             );
    //             if (response2.data) {
    //                 console.log(response2.data);
    //                 setResultSGWState('Success');
    //             } else {
    //                 console.log('Failed to set SGW data');
    //                 setResultSGWState('Fail');
    //                 return false;
    //             }
    //         } catch (error) {
    //             setResultSGWState('Fail');
    //             console.log('Error setting SGW data:', error);
    //             return false;
    //         }

    //         try {
    //             const postVNGData = {
    //                 id: NewVNGDataState[0].id,
    //                 label: NewVNGDataState[0].label,
    //                 parent_id: 0,
    //             };
    //             const response3 = await api.post(
    //                 `${API_VNG_URL}`,
    //                 postVNGData
    //             );
    //             if (response3.data) {
    //                 console.log(response3.data);
    //                 setResultCreateVNGState('Success');
    //             } else {
    //                 console.log('Failed to set VNG data');
    //                 setResultCreateVNGState('Fail');
    //                 return false;
    //             }
    //         } catch (error) {
    //             setResultCreateVNGState('Fail');
    //             console.log('Error setting VNG data:', error);
    //             return false;
    //         }

    //         try {
    //             if (VNGDataState.length > 0) {
    //                 const postVNData = {
    //                     vr_ids: [String(VNDataState.vr.id)]
    //                 };
    //                 const response3 = await api.put(
    //                     API_VNG_URL+'/'+Number(NewVNGDataState[0].id)+'/vrs',
    //                     postVNData
    //                 );
    //                 if (response3.data) {
    //                     console.log(response3.data);
    //                     updateResultVNGState(0, 'Success');
    //                 } else {
    //                     console.log('Failed to set VNG data');
    //                     updateResultVNGState(0, 'Fail');
    //                     return false;
    //                 }
    //             }
    //         } catch (error) {
    //             updateResultVNGState(0, 'Fail');
    //             console.log('Error setting VNG data:', error);
    //             return false;
    //         }

    //         try {
    //             if (VNGDataState.length > 0) {
    //                 for (let i = 0; i < VNGDataState.length; i++) {
    //                     const postVNData = {
    //                         vr_ids: [String(VNDataState.vr.id)]
    //                     };
    //                     const response3 = await api.put(
    //                         `${API_VNG_URL}/${Number(VNGDataState[i].id)}/vrs`,
    //                         postVNData
    //                     );
    //                     if (response3.data) {
    //                         console.log(response3.data);
    //                         updateResultVNGState(i, 'Success');
    //                     } else {
    //                         console.log('Failed to set VNG data');
    //                         updateResultVNGState(i, 'Fail');
    //                         return false;
    //                     }
    //                 }
    //             }
    //         } catch (error) {
    //             updateResultVNGState(0, 'Fail');
    //             console.log('Error setting VNG data:', error);
    //             return false;
    //         }
    //         setPassAll(true);
    //         // 세 요청이 모두 성공했을 때 true 반환
    //         return true;
    // }

    // unmapVNG 함수
    const unmapVNG = async (info) => {
        console.log(info);
        try {
            const response = await api.put(
                API_VNG_URL+'/'+String(info.id)+'/vrs_delete',
                { vr_ids: info.vr_list.map(vr => String(vr.id)) }
            );
            if (response.data) {
                console.log(response.data);
                return true;
            } else {
                console.log('Failed to unmap VNG data');
                return false;
            }
        } catch (error) {
            console.log('Error unmapping VNG data:', error);
            return false;
        }
    };


    const handleRollback = async () => {
        setVNContentState('삭제');
        setSGWContentState('UNMAP');
        setNEWVNGContentState('삭제');
        setVNGContentState(VNGData.map(() => 'UNMAP'));
        setRollback(true);
    
        // 1. Check and rollback VNG mapping if it was successful
        if (ResultVNGState.some(status => status === 'Success')) {
            for (let i = 0; i < VNGDataState.length; i++) {
                if (ResultVNGState[i] === 'Success') {
                    const unmapInfo = {
                        id: VNGDataState[i].id,
                        vr_list: [{ id: VNDataState.vr.id }]
                    };
                    const unmapResult = await unmapVNG(unmapInfo);
                    if (!unmapResult) {
                        updateResultVNGState(i, 'Fail');
                        return false;
                    }
                    updateResultVNGState(i, 'Success');
                }
            }
        }

        // 2. Check and rollback VNG creation if it was successful
        if (ResultCreateVNGState === 'Success' && NewVNGDataState) {
            setResultCreateVNGState('');
            try {
                const response3 = await api.delete(API_VNG_URL+'/'+NewVNGDataState.id);
                if (response3.data) {
                    console.log(response3.data);
                    setResultCreateVNGState('Success');
                } else {
                    console.log('Failed to delete VNG data');
                    setResultCreateVNGState('Fail');
                    return false;
                }
            } catch (error) {
                setResultCreateVNGState('Fail');
                console.log('Error deleting VNG data:', error);
                return false;
            }
        }
    
        // 3. Check and rollback SGW mapping if it was successful
        if (ResultSGWState === 'Success') {
            setResultSGWState('');
            try {
                const postSGWData = {
                    gtw: SGWDataState.gtw,
                    vr_list: SGWDataState.vr_list.filter(vr => vr.id !== VNDataState.vr.id)
                };
                console.log('Sending data:', postSGWData);
                const response2 = await api.put(
                    API_SGW_URL + '/id/' + String(SGWDataState.gtw.gtw_id),
                    postSGWData
                );
                if (response2.data) {
                    console.log(response2.data);
                    setResultSGWState('Success');
                } else {
                    console.log('Failed to set SGW data');
                    setResultSGWState('Fail');
                    return false;
                }
            } catch (error) {
                setResultSGWState('Fail');
                console.log('Error setting SGW data:', error);
                return false;
            }
        }
    
        // 4. Check and rollback VN creation if it was successful
        if (ResultVNState === 'Success') {
            setResultVNState('');
            try {
                const response1 = await api.delete(API_VR_URL + '/id/' + VNDataState.vr.id);
                if (response1.data) {
                    console.log(response1.data);
                    setResultVNState('Success');
                } else {
                    console.log('Failed to delete VR data');
                    setResultVNState('Fail');
                    return false;
                }
            } catch (error) {
                setResultVNState('Fail');
                console.log('Error deleting VR data:', error);
                return false;
            }
        }
    
        setPassAll(true);
        return true;
    };
    
    const handleButtonEditVN = async () => {
        // if (VNEditState === 'edit') {
        //     try {
        //         const VNDataStateWithGtw = {
        //             ...VNDataState, // 기존의 VNDataState를 그대로 복사
        //             gtw: {
        //               id: SGWDataState.gtw.gtw_id,
        //               name: SGWDataState.gtw.gtw_nm
        //             }
        //         };
        //         const response1 = await api.post(API_VR_URL, VNDataStateWithGtw);
        //         if (response1.data) {
        //             console.log(response1.data);
        //             setResultVNState('Success');
        //         } else {
        //             console.log('Failed to set VR data');
        //             return false;
        //         }
        //     } catch (error) {
        //         console.log('Error setting VR data:', error);
        //         return false;
        //     }
    
        //     try {
        //         const postSGWData = {
        //             gtw_id: SGWDataState.gtw.gtw_id,
        //             vr_id: VNDataState.vr.id,
        //         };
        //         const response2 = await api.put(
        //             `${API_SGW_URL}/map_Vr/`,
        //             postSGWData
        //         );
        //         if (response2.data) {
        //             console.log(response2.data);
        //             setResultSGWState('Success');
        //         } else {
        //             console.log('Failed to set SGW data');
        //             return false;
        //         }
        //     } catch (error) {
        //         console.log('Error setting SGW data:', error);
        //         return false;
        //     }
            
        //     try {
        //         const postVNGData = {
        //             id: VNGDataState.idx,
        //             enable: VNGDataState.enable,
        //             label: VNGDataState.name,
        //             parent_id: 0,
        //             prefix_label:'',
        //             sort:1
        //         };
        //         const response3 = await api.put(
        //             `${API_VNG_URL}/${VNGDataState.idx}/vrs`,
        //             postVNGData
        //         );
        //         if (response3.data) {
        //             console.log(response3.data);
        //             setResultVNGState('Success');
        //         } else {
        //             console.log('Failed to set VNG data');
        //             return false;
        //         }
        //     } catch (error) {
        //         console.log('Error setting VNG data:', error);
        //         return false;
        //     }
        //     // 세 요청이 모두 성공했을 때 true 반환
        //     setPassAll(true);

        //     return true;
        // } else {
        //     return false; // 'edit' 상태가 아니므로 false 반환
        // }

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
                        <div style={{margin:'10px', marginLeft:'15px', fontSize:'20px', fontWeight:'500'}}>Command List</div>
                    </div>
                    <div style={{padding:20, overflowY: 'auto' }}>
                        <Card sx={{maxWidth: 'auto'}}>
                            <Typography component='div' style={{fontSize:'15px', padding:'10px 10px 10px 10px'}}>
                                <FormControl sx={{ minWidth: '690px', minHeight:'60px'}}>
                                    <Table stickyHeader aria-label="sticky table" size="small" >
                                        <TableHead>
                                            <TableRow style={{ height: '30px' }}>
                                                {headCells.map((headCell) => (
                                                    <TableCell
                                                        key={headCell.id}
                                                        align={headCell.numeric ? 'right' : 'left'}
                                                        padding={headCell.disablePadding ? 'none' : 'normal'}
                                                        sx={{
                                                            color: '#000000',
                                                            width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'
                                                        }}
                                                    >
                                                        {headCell.label}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {!rollback ? (
                                                <>
                                                    <TableRow style={{ height: '30px' }}>
                                                        <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                            <div>&nbsp;1</div>
                                                        </TableCell>
                                                        <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                            <div>VN</div>
                                                        </TableCell>
                                                        <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                            <div>VN(ID: {VNDataState?.vr?.id}, NAME: {VNDataState?.vr?.name}) {VNContentState}</div>
                                                        </TableCell>
                                                        <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                                                            backgroundColor: ResultVNState === '' ? '' :
                                                            ResultVNState === 'Success' ? '#00C250' : '#CE0000'
                                                        }}>
                                                            <div>{ResultVNState}</div>
                                                        </TableCell>
                                                        <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                            <div>{MessageVNState}</div>
                                                        </TableCell>
                                                    </TableRow>
                                                    <TableRow style={{ height: '30px' }}>
                                                        <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                            <div>&nbsp;2</div>
                                                        </TableCell>
                                                        <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                            <div>SGW</div>
                                                        </TableCell>
                                                        <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                            <div>
                                                                VN(ID: {VNDataState?.vr?.name},&nbsp;{SGWContentState} MAP TO SGW({SGWDataState?.gtw?.gtw_nm})
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                                                            backgroundColor: 
                                                            ResultSGWState === '' ? 'inherit' :
                                                            ResultSGWState === 'Success' ? '#00C250' :
                                                            ResultSGWState === 'Fail' ? '#CE0000' : 'inherit'
                                                        }}>
                                                            <div>{ResultSGWState}</div>
                                                        </TableCell>
                                                        <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                            <div>{MessageSGWState}</div>
                                                        </TableCell>
                                                    </TableRow>
                                                    {NewVNGDataState ? (
                                                        <>
                                                            <TableRow style={{ height: '30px' }}>
                                                                <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                    <div>&nbsp;3</div>
                                                                </TableCell>
                                                                <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                    <div>VN 그룹</div>
                                                                </TableCell>
                                                                <TableCell sx={{width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>
                                                                    {NewVNGDataState.length === 0 ? (
                                                                        <div>데이터 로딩 중...</div>
                                                                    ) : (
                                                                        <div>VN 그룹(ID:{NewVNGDataState.id}, NAME: {NewVNGDataState.name}) {NEWVNGContentState}</div>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell sx={{
                                                                    width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                                                                    backgroundColor: ResultCreateVNGState === '' ? 'inherit' :
                                                                        ResultCreateVNGState === 'Success' ? '#00C250' :
                                                                            ResultCreateVNGState === 'Fail' ? '#CE0000' : 'inherit'
                                                                }}>
                                                                    <div>{ResultCreateVNGState}</div>
                                                                </TableCell>
                                                                <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                    <div>{MessageVNGState}</div>
                                                                </TableCell>
                                                            </TableRow>
                                                            <TableRow style={{ height: '30px' }}>
                                                                <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                    <div>&nbsp;4</div>
                                                                </TableCell>
                                                                <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                    <div>VN 그룹</div>
                                                                </TableCell>
                                                                <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>
                                                                    {NewVNGDataState.length === 0 ? (
                                                                        <div>데이터 로딩 중...</div>
                                                                    ) : (
                                                                        <div>VN ({VNDataState.vr.name}) MAP TO VN 그룹({NewVNGDataState.name})</div>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell sx={{
                                                                    width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                                                                    backgroundColor: ResultVNGState[0] === '' ? 'inherit' :
                                                                        ResultVNGState[0] === 'Success' ? '#00C250' :
                                                                        ResultVNGState[0] === 'Fail' ? '#CE0000' : 'inherit'
                                                                }}>
                                                                    <div>{ResultVNGState}</div>
                                                                </TableCell>
                                                                <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>
                                                                    <div>{MessageVNGState}</div>
                                                                </TableCell>
                                                            </TableRow>
                                                        </>
                                                    ) : (
                                                        VNGDataState.map((item, index) => (
                                                            <TableRow key={item.id} style={{ height: '30px' }}>
                                                                <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                    <div>&nbsp;{3+index}</div>
                                                                </TableCell>
                                                                <TableCell sx={{width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                    <div>VN 그룹</div>
                                                                </TableCell>
                                                                <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                    <div>VN(ID:{VNDataState.vr.name}, {VNGContentState[index]} MAP TO VN 그룹({item.name}))</div>
                                                                </TableCell>
                                                                <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                                                                    backgroundColor: 
                                                                    ResultVNGState[index] === '' ? 'inherit' :
                                                                    ResultVNGState[index] === 'Success' ? '#00C250' :
                                                                    ResultVNGState[index] === 'Fail' ? '#CE0000' : 'inherit'                                                            
                                                                }}>
                                                                    <div>{ResultVNGState[index]}</div>
                                                                </TableCell>
                                                                <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                    <div>{MessageVNGState}</div>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))
                                                    )}
                                                </>
                                            ) : (
                                                <>
                                                    {VNGDataState.slice().reverse().filter((_, index) => ResultVNGState[index] === 'Success').map((item, index) => (
                                                        <TableRow key={item.id} style={{ height: '30px' }}>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                <div>&nbsp;{index + 1}</div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                <div>VN 그룹</div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                <div>VN(ID:{VNDataState.vr.name}, {VNGContentState[index]} TO VN 그룹({item.name}))</div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                                                                backgroundColor: ResultVNGState[index] === '' ? 'inherit' :
                                                                ResultVNGState[index] === 'Success' ? '#00C250' :
                                                                ResultVNGState[index] === 'Fail' ? '#CE0000' : 'inherit'
                                                            }}>
                                                                <div>{ResultVNGState[index]}</div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                <div>{MessageVNGState}</div>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                    {NewVNGDataState && ResultCreateVNGState === 'Success' && (
                                                        <>
                                                        {
                                                            ResultVNGState[0] === 'Success' && (
                                                                <TableRow style={{ height: '30px' }}>
                                                                    <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>
                                                                        <div>&nbsp;{VNGDataState.filter((_, index) => ResultVNGState[index] === 'Success').length + 1}</div>
                                                                    </TableCell>
                                                                    <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>
                                                                        <div>VN 그룹</div>
                                                                    </TableCell>
                                                                    <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>
                                                                        {NewVNGDataState.length === 0 ? (
                                                                            <div>데이터 로딩 중...</div>
                                                                        ) : (
                                                                            <div>VN ({VNDataState.vr.name}) UNMAP TO VN 그룹({NewVNGDataState.name})</div>
                                                                        )}
                                                                    </TableCell>
                                                                    <TableCell sx={{
                                                                        width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                                                                        backgroundColor: ResultVNGState[0] === '' ? 'inherit' :
                                                                            ResultVNGState[0] === 'Success' ? '#00C250' :
                                                                            ResultVNGState[0] === 'Fail' ? '#CE0000' : 'inherit'
                                                                    }}>
                                                                        <div>{ResultVNGState[0]}</div>
                                                                    </TableCell>
                                                                    <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>
                                                                        <div>{MessageVNGState}</div>
                                                                    </TableCell>
                                                                </TableRow>
                                                            )
                                                        }
                                                        <TableRow style={{ height: '30px' }}>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                            <div>&nbsp;
                                                                {ResultVNGState[0] === 'Success' 
                                                                    ? VNGDataState.filter((_, index) => ResultVNGState[index] === 'Success').length + 2 
                                                                    : VNGDataState.filter((_, index) => ResultVNGState[index] === 'Success').length + 1 }
                                                                </div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                <div>VN 그룹</div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                {NewVNGDataState.length === 0 ? (
                                                                    <div>데이터 로딩 중...</div>
                                                                ) : (
                                                                    <div>VN 그룹(ID:{NewVNGDataState.id}, NAME:({NewVNGDataState.name})) {NEWVNGContentState}</div>
                                                                )}
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                                                                backgroundColor: ResultCreateVNGState === '' ? 'inherit' :
                                                                ResultCreateVNGState === 'Success' ? '#00C250' :
                                                                ResultCreateVNGState === 'Fail' ? '#CE0000' : 'inherit'
                                                            }}>
                                                                <div>{ResultCreateVNGState}</div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                <div>{MessageVNGState}</div>
                                                            </TableCell>
                                                        </TableRow>
                                                        </>
                                                    )}
                                                    {ResultSGWState === 'Success' && (
                                                        <TableRow style={{ height: '30px' }}>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                <div>&nbsp;{VNGDataState.filter((_, index) => ResultVNGState[index] === 'Success').length + (NewVNGDataState && ResultCreateVNGState === 'Success' ? 1 : 0) + 1}</div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                <div>SGW</div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                <div>VN(ID:{VNDataState.vr.name},&nbsp;{SGWContentState} TO SGW({SGWDataState.gtw.gtw_nm}))</div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                                                                backgroundColor: 
                                                                ResultSGWState === '' ? 'inherit' :
                                                                ResultSGWState === 'Success' ? '#00C250' :
                                                                ResultSGWState === 'Fail' ? '#CE0000' : 'inherit'
                                                            }}>
                                                                <div>{ResultSGWState}</div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                <div>{MessageSGWState}</div>
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                    {ResultVNState === 'Success' && (
                                                        <TableRow style={{ height: '30px' }}>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                <div>&nbsp;{VNGDataState.filter((_, index) => ResultVNGState[index] === 'Success').length + (NewVNGDataState && ResultCreateVNGState === 'Success' ? 1 : 0) + 2}</div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                <div>VN</div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                {SGWDataState.gtw && VNDataState.vr && (
                                                                    <div>VN(ID:{VNDataState.vr.id}, NAME : {VNDataState.vr.name}) {VNContentState}</div>
                                                                )}
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                                                                backgroundColor: ResultVNState === '' ? '' :
                                                                ResultVNState === 'Success' ? '#00C250' : '#CE0000'
                                                            }}>
                                                                <div>{ResultVNState}</div>
                                                            </TableCell>
                                                            <TableCell sx={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>
                                                                <div>{MessageVNState}</div>
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </>
                                            )}
                                        </TableBody>

                                    </Table>
                                </FormControl>
                            </Typography>
                        </Card>
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '60px', marginBottom: '20px' }}>
                            {passAll ? false : (
                                <Button
                                    variant="contained"
                                    onClick={handleCancleButton}
                                    sx={{ color: 'inherit', marginRight: '20px', backgroundColor: '#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8' } }}
                                >
                                    취소
                                </Button>
                            )}
                            <>
                                {passAll ? (
                                    <Button
                                        variant="contained"
                                        onClick={handleCloseNEWVN}
                                        sx={{ color: 'inherit', backgroundColor: '#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8' } }}
                                    >
                                        종료
                                    </Button>
                                ) : (
                                    passRollback ? (
                                        <Button
                                            variant="contained"
                                            onClick={handleRollback}
                                            sx={{ marginLeft: '20px', backgroundColor: '#171C61', '&:hover': { backgroundColor: '#383C77' } }}
                                        >
                                            롤백수행
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="contained"
                                            onClick={handleButtonNEWVN}
                                            sx={{ marginLeft: '20px', backgroundColor: '#171C61', '&:hover': { backgroundColor: '#383C77' } }}
                                        >
                                            명령수행
                                        </Button>
                                    )
                                )}
                            </>
                        </div>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default VRCmdList;