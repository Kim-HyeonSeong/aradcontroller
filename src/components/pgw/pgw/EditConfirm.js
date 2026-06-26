import React, { useMemo, useState } from 'react';
import * as CvtDvc from '../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as CstDef from '../../../commons/CstDef';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import { Modal, Box, Typography, Button, } from '@mui/material';
import SesstionError from '../../cards/SesstionError';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';


const EditConfirm = ({show, onHide, editPGW}) => {
    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const style = useMemo(() => ({
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 'auto',
        height: 'auto', // 뷰포트 기준 높이 설정
        bgcolor: 'background.paper',
        boxShadow: 24,
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []); // VNEditState가 변경될 때마다 스타일을 재계산

    const handleCancleButton = () => {
        onHide();
    }

    const rebootDevice = async() => {
        let dvc_list = {
            dvc_ids: [],
        };

        console.log(editPGW);

        let dvc_id = editPGW.device_info.dvc_id;

        dvc_list.dvc_ids.push(dvc_id);
        console.log(dvc_list);

        let cmd = CvtDvc.getDvcRebootToBulkCmd(editPGW.device_info);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        console.log(cmd);
        setModalBulkCmd(true);
        setCmdData(cmd);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        onHide();
    }

    return (
        <Modal
            open={show} 
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
        >
            <Box
                sx={style}
                tabIndex={-1}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (ModalBulkCmd || errorModal) return;
                    e.preventDefault();
                    rebootDevice();
                }}
            >
                <div style={{
                        display: 'flex',
                        justifyContent: 'left',
                        alignItems: 'center',
                        backgroundColor: '#171C61',
                        color: 'white',
                        borderRadius: '7px 7px 0 0',
                        height: '40px',
                    }}>
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '17px', fontWeight: 500}}>
                            안내
                        </div>
                    </div>
                <div style={{borderBottom:'1px solid #d5d5d5'}}>
                    <Typography align="left" sx={{fontSize:'14px', margin:'20px'}}>변경내용 반영을 위해 해당 PGW의 리부팅이 필요합니다.<br/>
                    실행하시겠습니까?</Typography>
                </div>
                <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 20px'}}>
                    <Button
                        variant="contained"
                        onClick={rebootDevice}
                        sx={{marginRight:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >
                        예
                    </Button>
                    <Button variant="contained" onClick={handleCancleButton} sx={{ color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>아니오</Button>
                </div>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
            </Box>
        </Modal>
    );
};

export default EditConfirm;