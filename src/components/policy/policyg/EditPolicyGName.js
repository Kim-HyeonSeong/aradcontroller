import React, { useEffect, useMemo } from 'react';
import { Modal, Box, Typography, Button, Card, CardContent, TextField } from '@mui/material';
import { useState } from 'react';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CstDef from '../../../commons/CstDef';
import SesstionError from '../../cards/SesstionError';
import * as CvtPolg from '../../bulk_cmd/convert/pol/ConvertPolicyGroupCmd';


const EditPolicyGName = ({show, onHide, SelectedPolicyGroup, onRefresh, SelectedLabelId, EditStatus, onAddPolicyG}) => {
    const [MaxId, setMaxId] = useState(0);
    const [PolicyGName, setPolicyGName] = useState('');
    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        if (show && SelectedPolicyGroup) {
            setPolicyGName(SelectedPolicyGroup.label || '');
        }
    }, [show, SelectedPolicyGroup]);

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '500px', // 최대 너비를 500px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const handleCancleButton = () => {
        setPolicyGName("");
        setMaxId(0);
        setCmdData([]);
        if (onRefresh) onRefresh();
        onHide();
    }

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'PolicyGName') {
            setPolicyGName(value);
        } 
    };

    const handleNewPolicyGData = async() => {
        let cmd = CvtPolg.getPolgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        setMaxId(ret.id || 0);
        let PolicyGId = ret.id || 0;

        const nextId = PolicyGId + 1;
        if (SelectedLabelId === '0'){
            setPolicyGName('Default_Policy_Group_' + nextId);
        } else {
            setPolicyGName('Sub_Group_' + nextId);
        }
    }

    const handleButtonEditPolicy = async() => {
        let cmd;

        if (EditStatus === true) {
            const data = {
                id: Number(SelectedPolicyGroup.id),
                label: PolicyGName,
                parent_id: Number(SelectedPolicyGroup.parent_id),
                enable: SelectedPolicyGroup.enable,
                prefix_label: SelectedPolicyGroup.prefix_label,
                sort: SelectedPolicyGroup.sort,
                children: SelectedPolicyGroup.children
            };

            cmd = CvtPolg.getPolgModifyToBulkCmd(data);
        } else {
            const newId = MaxId + 1;
            
            const newPolicyGroup = {
                id: newId,
                label: PolicyGName,
                parent_id: SelectedLabelId ? parseInt(SelectedLabelId) : 0,
            }

            cmd = CvtPolg.getPolgCreateToBulkCmd(newPolicyGroup);
        }

        setCmdData(cmd);
        setModalBulkCmd(true);
    }

    const refreshPolyg = async (result, createdIds) => {
        let cmd = CvtPolg.getPolgShowToBulkCmd(createdIds[0].id);
        let ret = await applyCmd(cmd);

        if (ret.result != CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            console.log('refreshPolicyGroup ret.data:', ret.data);
            const newPolicyGroup = ret.data;
            onAddPolicyG(newPolicyGroup);
        }
    }
     
    const cmdListClose = async (result, createdIds) => {
        if (EditStatus !== true && onAddPolicyG) {
            refreshPolyg(result, createdIds); // VNG 목록 새로고침
        }

        handleCancleButton();
        setModalBulkCmd(false);
    }

    useEffect(() => {
        if (show && EditStatus === false) {
            handleNewPolicyGData();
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
                tabIndex={-1}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && PolicyGName && !modalBulkCmd && !errorModal) {
                        e.preventDefault();
                        handleButtonEditPolicy();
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
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '17px', fontWeight: '500'}}>
                            {EditStatus ? '정책 그룹 이름 수정' : '정책 그룹 생성'}
                        </div>
                    </div>
                    <div style={{ padding: 16, overflowY: 'auto' }}>
                        <CardContent sx={{padding :'0px'}}>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', padding:'0px 10px'}}>
                                <TextField
                                    id='PolicyGName'
                                    variant="standard"
                                    style={{width:'100%'}}
                                    label="정책 그룹 이름"
                                    value={PolicyGName}
                                    onChange={handleChange}
                                    autoFocus
                                    autoComplete='off'
                                    InputLabelProps={{
                                        shrink: PolicyGName ? true : undefined
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-input': {
                                            padding: '8px'
                                        },
                                    }}
                                />
                            </Typography>
                        </CardContent>
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'20px 0px 0px 0px'}}>
                            <Button
                                variant="contained"
                                onClick={handleButtonEditPolicy}
                                disabled={!PolicyGName}
                                sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            >
                                확인
                            </Button>
                            <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>

                            <BulkCmdList show={modalBulkCmd} onHide={cmdListClose} data={cmdData} onRefresh={onRefresh}/>
                            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
                        </div>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default EditPolicyGName;