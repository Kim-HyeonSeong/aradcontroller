import React, { useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Modal, TextField, Typography } from '@mui/material';
import * as CvtDvcg from '../../bulk_cmd/convert/device/ConvertDeviceGroupCmd';
import * as CstDef from '../../../commons/CstDef';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';


const EditPGWG = ({show, onHide, SelectedPGWGroup, onRefresh, onUpdate}) => {
    const [PGWGName, setPGWGName] = useState('');

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        if (show && SelectedPGWGroup) {
            setPGWGName(SelectedPGWGroup.label);
        }
    }, [show, SelectedPGWGroup]);

    const handleCancleButton = () => {
        setPGWGName("");

        onHide();
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setPGWGName("");
        onRefresh();
        onHide();
    }

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'PGWGName') {
            setPGWGName(value);
        } 
    };

    const handleButtonEditPGWG = async() => {
        const data = {
            id: Number(SelectedPGWGroup.id),
            label: PGWGName,
            parent_id: Number(SelectedPGWGroup.parent_id),
            enable: SelectedPGWGroup.enable,
            prefix_label: SelectedPGWGroup.prefix_label,
            sort: SelectedPGWGroup.sort,
            children: SelectedPGWGroup.children
        };

        let cmd = CvtDvcg.getDvcgModifyToBulkCmd(data);

        setCmdData(cmd);
        setModalBulkCmd(true);
    }

    const style = useMemo(() => ({
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 500,
        height: 'auto', // 높이를 자동으로 조정
        maxHeight: '90vh', // 최대 높이를 뷰포트 기준으로 설정
        bgcolor: 'background.paper',
        boxShadow: 24,
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []); // VNEditState가 변경될 때마다 스타일을 재계산

    return (
        <Modal
            open={show} 
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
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
                        height: '50px',
                    }}>
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '17px', fontWeight: '500'}}>
                            PGW 그룹 이름 변경
                        </div>
                    </div>
                    <div style={{ padding: 20, overflowY: 'auto' }}>
                        <Card sx={{maxWidth: 800}}>
                            <CardContent>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'15px', padding:'0px 10px'}}>
                                    <TextField
                                        id='PGWGName'
                                        variant="standard"
                                        style={{width:'100%'}}
                                        label="PGW 그룹 이름 변경"
                                        value={PGWGName}
                                        onChange={handleChange}
                                        autoComplete='off'
                                        sx={{
                                            '& .MuiOutlinedInput-input': {
                                                padding: '8px'
                                            },
                                        }}
                                    />
                                </Typography>
                            </CardContent>
                        </Card>
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px 0px 0px'}}>
                            <Button
                                variant="contained"
                                onClick={handleButtonEditPGWG}
                                disabled={!PGWGName}
                                sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            >
                                확인
                            </Button>
                            <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                            
                        </div>
                    </div>
                    <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                </div>
            </Box>
        </Modal>
    );
};

export default EditPGWG;