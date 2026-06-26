import React, { useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Divider, Modal, TextField, Typography } from '@mui/material';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import * as CvtVng from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as CstDef from '../../../../commons/CstDef';
import SesstionError from '../../../cards/SesstionError';


const EditVNG = ({show, onHide, SelectedVNGroup, SelectedLabelId, EditStatus, onRefresh, onAddVNG,}) => {
    const [MaxId, setMaxId] = useState(0);
    const [VNGName, setVNGName] = useState('');
    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        if (show && SelectedVNGroup) {
            setVNGName(SelectedVNGroup.label);
        }
    }, [show, SelectedVNGroup]);

    const handleCancleButton = () => {
        setVNGName("");
        setMaxId(0);
        setCmdData([]);
        if (onRefresh) onRefresh();
        onHide();
    }

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'VNGName') {
            setVNGName(value);
        } 
    };

    const handleButtonEditVng = async() => {
        let cmd;

        if (EditStatus === true) {
            const data = {
                id: Number(SelectedVNGroup.id),
                label: VNGName,
                parent_id: Number(SelectedVNGroup.parent_id),
                enable: SelectedVNGroup.enable,
                prefix_label: SelectedVNGroup.prefix_label,
                sort: SelectedVNGroup.sort,
                children: SelectedVNGroup.children
            };
            cmd = CvtVng.getVngModifyToBulkCmd(data);  
        } else {
            const newId = MaxId + 1;
            
            const newVNGroup = {
                id: newId,
                label: VNGName,
                parent_id: SelectedLabelId ? parseInt(SelectedLabelId) : 0,
            }
            cmd = CvtVng.getVngCreateToBulkCmd(newVNGroup);
        }

        setCmdData(cmd);
        
        setModalBulkCmd(true);
    }

    const handleNewVngData = async() => {
        let cmd = CvtVng.getVngShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        setMaxId(ret.id || 0);
        let VngId = ret.id || 0;

        const nextId = VngId + 1;
        if (SelectedLabelId === '0'){
            setVNGName('Default_Vng_' + nextId);
        } else {
            setVNGName(SelectedVNGroup.label + '-Child-VNGr-' + nextId);
        }
    }

    const refreshVNG = async (result, createdIds) => {
        let cmd = CvtVng.getVngShowToBulkCmd(createdIds[0].id);
        let ret = await applyCmd(cmd);

        // if (ret.result != CstDef.BULK_PROC_SUCCESS) {
        //     setErrorMessage(ret.msg);
        //     setErrorModal(true);
        //     return;
        // }

        if (ret.data) {
            console.log('refreshVNG ret.data:', ret.data);
            const newVng = ret.data;
            onAddVNG(newVng);
        }
    }

    const cmdListClose = async (result, createdIds) => {
        if (EditStatus !== true && onAddVNG) {
            refreshVNG(result, createdIds); // VNG 목록 새로고침
        }

        handleCancleButton();
        setModalBulkCmd(false);
    }

    // VNEditState에 따라 높이를 동적으로 설정하는 스타일 객체 생성
    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '500px', // 최소 너비를 400px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    useEffect(() => {
        if (show && EditStatus === false) {
            handleNewVngData();
            console.log('selectedLabelId:', SelectedLabelId);
        }
    }, [show, EditStatus]);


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
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && VNGName) {
                        e.preventDefault();
                        handleButtonEditVng();
                    }
                }}
                tabIndex={-1} // Box가 포커스를 받을 수 있도록 설정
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
                        height: '50px',
                    }}>
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '17px', fontWeight: '500'}}>
                            {
                                EditStatus === false ? '가상 네트워크(VN) 그룹 생성' : '가상 네트워크(VN) 그룹 수정'
                            }
                        </div>
                    </div>
                    <div style={{ padding: 16, overflowY: 'auto' }}>
                        <CardContent sx={{padding :'0px'}}>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px',}}>
                                <TextField
                                    id='VNGName'
                                    variant="standard"
                                    style={{width:'100%'}}
                                    label="가상 네트워크(VN) 그룹 이름"
                                    value={VNGName || ''}
                                    onChange={handleChange}
                                    autoComplete='off'
                                    sx={{
                                        '& .MuiInputBase-input': {
                                            fontSize: '14px',
                                        },
                                        '& .MuiOutlinedInput-input': {
                                            padding: '8px',
                                        },
                                    }}
                                />
                            </Typography>
                        </CardContent>
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'16px 0px 0px 0px'}}>
                            <Button
                                variant="contained"
                                onClick={handleButtonEditVng}
                                disabled={!VNGName}
                                sx={{marginRight:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            >
                                확인
                            </Button>
                            <Button variant="contained" onClick={handleCancleButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>

                            <BulkCmdList show={modalBulkCmd} onHide={cmdListClose} data={cmdData} onRefresh={onRefresh}/>
                            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
                        </div>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default EditVNG;