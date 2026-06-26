import React, { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, TextField, Typography } from "@mui/material";
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtSnwg from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkGroupCmd';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../cards/SesstionError';


const NewEditSNWG = ({show, onHide, SelectedSNWGData, EditStatus, onRefresh, onAddSNWG, vnName}) => {
    const [newSNWGName, setNewSNWGName] = useState('');

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const handleChange = (event) => {
        setNewSNWGName(event.target.value);
    };

    const handleClose = () => {
        setNewSNWGName('');
        onRefresh?.();
        onHide();
    };

    const refreshSNWG = async (result, createdIds) => {
        let cmd = CvtSnwg.getSnwgShowToBulkCmd(createdIds[0].id);
        let ret = await applyCmd(cmd);

        // if (ret.result != CstDef.BULK_PROC_SUCCESS) {
        //     setErrorMessage(ret.msg);
        //     setErrorModal(true);
        //     return;
        // }

        if (ret.data) {
            const newSNWG = ret.data.svc_ntwk_group;
            onAddSNWG(newSNWG);
        }
    }

    const cmdListClose = async (result, createdIds) => {
        if (EditStatus !== true && onAddSNWG && createdIds && createdIds.length > 0) {
            refreshSNWG(result, createdIds); // SNWG 목록 새로고침
        }

        setModalBulkCmd(false);
        setCmdData([]);
        handleClose();
    }

    const getNewSNWG = async () => {
        let cmd = CvtSnwg.getSnwgShowNewToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result != CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if (onAddSNWG && vnName) {
                setNewSNWGName('SNWGr-' + vnName);
            } else {
                setNewSNWGName('SNWGr-' + Number(ret.data));
            }
        }
    }

    const handleEditSNWG = () => {
        if (EditStatus) {
            let editSnwg = {
                snwg_id: SelectedSNWGData.svc_ntwk_group.id,
                snwg_name: newSNWGName,
            }
            let cmdList = [];
            let cmd = CvtSnwg.getSnwgRenameToBulkCmd(editSnwg);
            cmdList.push(cmd);
            setCmdData(cmdList);
            setModalBulkCmd(true);
        } else {
            let newSnwg={
                svc_ntwk_group: {
                id: uuidv4(),
                name: newSNWGName,
                desc: '',
                },
                snw_list: [],
            }

            let cmdList = [];
            let cmd = CvtSnwg.getSnwgCreateToBulkCmd(newSnwg);
            cmdList.push(cmd);
            setCmdData(cmdList);
            setModalBulkCmd(true);
        }
    };

    useEffect(() => {
        if (show && EditStatus && SelectedSNWGData) {
            setNewSNWGName(SelectedSNWGData.svc_ntwk_group.name);
        } else if (show && !EditStatus) {
            getNewSNWG();
        }
    }, [show, EditStatus, SelectedSNWGData]);

    return (
        <>
            <Dialog
                open={show}
                onClose={onHide}
                aria-labelledby="draggable-dialog-title"
                PaperProps={{
                    sx: {
                        maxHeight: '90vh',   // 필요시 최대 높이 제한
                        width: '500px',
                    }
                }}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (ModalBulkCmd || errorModal) return;
                    if (!newSNWGName || newSNWGName.trim() === '') return;
                    e.preventDefault();
                    handleEditSNWG();
                }}
            >
                <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'15px'}}>
                    {
                        EditStatus === false ? '서비스 네트워크 그룹 생성' : '서비스 네트워크 그룹 수정'
                    }
                </DialogTitle>
                <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px'}}>
                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-end', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                        <div style={{minWidth:'100px',fontSize:'14px', paddingBottom:'4px'}}>그룹 이름</div>
                        <FormControl sx={{ width: '100%'}}>
                            <TextField
                                id='newSNWGName'
                                variant="standard"
                                onChange={handleChange}
                                value={newSNWGName || ''}
                                autoComplete='off'
                                sx={{
                                    width: '100%',
                                    '& .MuiInputBase-root': {
                                        fontSize: '14px',
                                    },
                                    '& .MuiInputBase-input': {
                                        padding: '0px 3px',
                                        height: '30px',
                                        fontSize: '14px',
                                    },
                                    '& .MuiInput-underline:after': {
                                        borderBottom: '2px solid #171C61', // 포커스 시 밑줄 색상
                                    },
                                    '& .MuiInput-underline.Mui-disabled:before': {
                                        borderBottom: '1px dashed #bdbdbd',
                                        borderBottomStyle: 'dashed',
                                    }
                                }}
                            />
                        </FormControl>
                    </Typography>
                </DialogContent>
                <Divider />
                <DialogActions sx={{
                    display: 'flex',            // Flexbox 사용
                    justifyContent: 'center',   // 가로 가운데 정렬
                    alignItems: 'center',        // 세로 가운데 정렬
                    gap: '20px',
                    padding: '10px !important',
                    paddingTop: '10px !important',
                    '& > :not(:first-of-type)': {
                        marginLeft: 0,
                }}}>
                    <Button
                        onClick={handleEditSNWG}
                        color="primary"
                        variant="contained"
                        disabled={!newSNWGName || newSNWGName.trim() === ''}
                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >
                        확인
                    </Button>
                    <Button onClick={handleClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                        취소
                    </Button>
                </DialogActions>
            </Dialog>
            
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
        </>
    )
}

export default NewEditSNWG;
