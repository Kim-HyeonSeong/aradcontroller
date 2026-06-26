import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Box, Typography, Button, Card, CardContent, TextField } from '@mui/material';
import * as CstDef from '../../../commons/CstDef';
import * as CvtPolg from '../../bulk_cmd/convert/pol/ConvertPolicyGroupCmd';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';


const AddPolicyG = ({show, onHide, onAddPolyg}) => {

    const [PolicyGName, setPolicyGName] = useState('');
    const [PolicyGIdx, setPolicyGIdx] = useState('');

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가
    
    
    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const handleCancleButton = () => {
        setPolicyGName("");

        onHide();
    }

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'PolicyGName') {
            setPolicyGName(value);
        } 
    };

    useEffect(() => {
        if(show) {
            getAllPolicyG();
        }
    }, [show]);

    const getAllPolicyG = async() => {
        let cmd = CvtPolg.getPolgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            console.log(ret);
            setPolicyGIdx(ret.id+1);
            setPolicyGName("Default_Policy_Group_"+(ret.id+1));
        }
    };

    const handleButtonEditPolicy = async() => {
        const data = {
            id: Number(PolicyGIdx),
            label: PolicyGName,
            parent_id: 0
        };

        let cmdList = [];
        let cmd = CvtPolg.getPolgCreateToBulkCmd(data);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const refreshPolicyg = async () => {
        console.log(PolicyGIdx);
        let cmd = CvtPolg.getPolgShowToBulkCmd(PolicyGIdx);
        let ret = await applyCmd(cmd);

        if (ret.result != CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const { name, ...rest } = ret.data;
            const newPolg = { ...rest, label: name };
            onAddPolyg(newPolg);
        }
    }

    const cmdListClose = () => {
        if (onAddPolyg) {
            refreshPolicyg(); // 정책 그룹 목록 새로고침
        }

        handleCancleButton();
        setModalBulkCmd(false);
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
            <Box
                sx={style}
                tabIndex={-1}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (ModalBulkCmd || errorModal) return;
                    if (!PolicyGName) return;
                    e.preventDefault();
                    handleButtonEditPolicy();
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
                            정책 그룹 생성
                        </div>
                    </div>
                    <div style={{ padding: 20, overflowY: 'auto' }}>
                        <Card sx={{width: 400}}>
                            <CardContent>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'15px', padding:'0px 10px'}}>
                                    <TextField
                                        id='PolicyGName'
                                        variant="standard"
                                        style={{width:'100%'}}
                                        label="정책 그룹 이름"
                                        value={PolicyGName}
                                        onChange={handleChange}
                                        sx={{
                                            '& .MuiOutlinedInput-input': {
                                                padding: '8px'
                                            },
                                        }}
                                    />
                                </Typography>
                            </CardContent>
                        </Card>
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', marginTop:'20px'}}>
                            <Button
                                variant="contained"
                                onClick={handleButtonEditPolicy}
                                disabled={!PolicyGName}
                                sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            >
                                확인
                            </Button>
                            <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                            
                        </div>
                        <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                        <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default AddPolicyG;