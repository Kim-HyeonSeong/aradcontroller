import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, TextField, Typography } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import * as CvtSysSetCmd from '../../../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';

const EditCopyAddressRule = ({show, onHide, SelectedAddressRule, onRefresh}) => {
    const [AddressRuleName, setAddressRuleName] = useState('');

    const [cmdData, setCmdData] = useState([]);
    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    
    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'ruleName') {
            setAddressRuleName(value);
        }
    }

    const handleClose = () => {
        setAddressRuleName('');
        onRefresh()
        onHide();
    }

    const handleCopyRule = async () => {
        let cmdList = [];
        const sendData = {
            addr_id: SelectedAddressRule.id,
            set_name: AddressRuleName,
        }
        let cmd = CvtSysSetCmd.getSysSetAddressingRuleCopyToBulkCmd(sendData);
        cmdList.push(cmd);
        setCmdData(cmdList);

        setModalBulkCmd(true);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        handleClose();
    }

    return (
        <Dialog 
            open={show} 
            onClose={onHide} 
            PaperProps={{
                sx: {
                    minWidth: '500px',  // 여기서 minWidth를 설정
                },
            }}
        >
            <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px', padding:'16px' }}>
                Address Rule 복사
            </DialogTitle>
            <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px'}}>
                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                fontSize:'15px',}}>
                    <div style={{minWidth:'180px',fontSize:'14px'}}>Address Rule Set Name</div>
                    <TextField
                        id='ruleName'
                        variant="standard"
                        style={{width:'100%'}}
                        value={AddressRuleName || ''}
                        onChange={handleChange}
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
                </Typography>
            </DialogContent>
            <Divider />
            <DialogActions sx={{
                display: 'flex',            // Flexbox 사용
                justifyContent: 'center',   // 가로 가운데 정렬
                alignItems: 'center',        // 세로 가운데 정렬
                gap: '8px',                // 버튼 간격
                padding: '10px !important',        // 내부 padding
                paddingTop: '10px !important',        // 내부 padding
            }}>
                <Button onClick={handleClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                    취소
                </Button>
                <Button
                    onClick={handleCopyRule}
                    color="primary"
                    variant="contained"
                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                >
                    확인
                </Button>

                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
            </DialogActions>
        </Dialog>
    )
}

export default EditCopyAddressRule;