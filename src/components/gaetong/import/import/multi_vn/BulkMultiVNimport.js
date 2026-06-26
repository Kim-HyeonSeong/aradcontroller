import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, styled, TextField, Typography } from '@mui/material';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { SnackbarAlertContext } from '../../../../../actions/SnackbarAlert';
import { ProgressContext } from '../../../../../actions/ProgressAlert';
import { applyCmd } from '../../../../bulk_cmd/api/ApplyCmdList';
import * as CvtStr from '../../../../../commons/ConvertValStr'
import * as CstDef from '../../../../../commons/CstDef';
import * as CvtVnCmd from '../../../../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import GetAppIcon from '@mui/icons-material/GetApp';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DeleteIcon from '@mui/icons-material/Delete';
import MultiVNImportError from './MultiVNImportError';
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';

const BulkMultiVNimport = () => {
    const boxRef = useRef(null);
    const inputRef = useRef();
    const [fileName, setFileName] = useState('');
    const [modalImport, setModalImport] = useState(false);
    const [dialogTitle, setDialogTitle] = useState('');     // Dialog 제목 관리
    const [importFile, setImportFile] = useState(null);
    const acceptedFileTypes = ['.xlsx', '.xls', '.csv'];
    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [cmdData, setCmdData] = useState([]);

    const [infoText, setInfoText] = useState('*스프레드 시트 파일을 선택해서 업로드 합니다.');
    const [infoTextColor, setInfoTextColor] = useState('inherit'); // 기본 색상

    const { showSnackbar } = useContext(SnackbarAlertContext); 
    const { showProgress, hideProgress } = useContext(ProgressContext);

    const handleImport = (event) => {
        const titlePrefix = 'Multi-VN';  // id에 따라 제목 설정
        setDialogTitle(`${titlePrefix} Import`);  // 다이얼로그 제목 설정
        //setImportName(titlePrefix);  // Import 이름 설정
        console.log('Import:', titlePrefix);  // Import 이름 확인
        setModalImport(true);  // 다이얼로그 열기
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        clearForm();
        setModalImport(false);
    }

    const handleImportError = (errorData) => {
        setErrorMessage(errorData);
        setErrorModal(true);
    }

    const handleImportErrorClose = () => {
        setErrorModal(false);
        setErrorMessage('');
        setModalBulkCmd(false);
        clearForm();
        setModalImport(false);
    }

    const clearForm = () => {
        //setFileName('');
        setCmdData([]);
        setImportFile(null);
        setFileName('');
        // 파일 선택 시 텍스트를 원상태로 변경
        setInfoText('*스프레드 시트 파일을 선택해서 업로드 합니다.');
        setInfoTextColor('inherit');
    }

    const handleClose = () => {
        clearForm();
        setModalImport(false);
    };

    const handleFileUploadClick = () => {
        if (inputRef.current) {
            inputRef.current.click();
        }
    };

    const VisuallyHiddenInput = styled('input')({
        clip: 'rect(0 0 0 0)',
        clipPath: 'inset(50%)',
        height: 1,
        overflow: 'hidden',
        position: 'absolute',
        bottom: 0,
        left: 0,
        whiteSpace: 'nowrap',
        width: 1,
    });

    const handleFileChange = (event) => {
        clearForm();

        if (event.target.files.length > 0) {
            const file = event.target.files[0];

            console.log('File selected:', file); // 파일 선택 확인

            if (validateFileType(file)) {
                setImportFile(file); // 파일 설정
                setFileName(file.name); // 파일 이름 설정

                // 파일이 유효할 때 경고 텍스트와 색상 변경
                setInfoText('*스프레드 시트 파일을 선택해서 업로드 합니다.');
                setInfoTextColor('inherit');
            }
            else  {
                console.log('Invalid file type:', file); // 유효하지 않은 파일 타입 확인

                // 파일이 유효하지 않을 때 경고 텍스트와 색상 변경
                setInfoText('스프레드 시트 파일만 업로드 가능(*.xlsx, *.xls, *.csv)');
                showSnackbar('스프레드 시트 파일만 업로드 가능(*.xlsx, *.xls, *.csv)', 'error');
                setInfoTextColor('red');
                
                handleRejectedFiles([file]);

            } 
        }
    };

    const validateFileType = (file) => {
        const fileExtension = `.${file.name.split('.').pop()}`.toLowerCase();  // 소문자로 변환하여 비교
        console.log('File extension:', fileExtension);  // 파일 확장자 확인
        return acceptedFileTypes.includes(fileExtension);
    };

    const handleRejectedFiles = (rejectedFiles) => {
        console.log(rejectedFiles);  // 콘솔에 파일 로그 출력
    };

    const sendImportFile = async () => {
        showProgress('circular','파일 적용 중...');  // 프로그레스 바 표시
    
        // 파일 유효성 검사 (예: 파일이 존재하는지, 허용된 파일 형식인지 등)
        if (!importFile) {
            showSnackbar('파일을 선택해주세요.', 'error');
            hideProgress();  // 프로그레스 바 숨김
            return;
        }
    
        // 데이터를 서버에 전송
        await importData();
    
        hideProgress();  // 프로그레스 바 숨김
    };
    
    const importData = async () => {
        let cmdList = [];
        console.log('Import file:', importFile);  // 파일 확인
        let cmd = CvtVnCmd.getVnImportMultiVnToBulkCmd(importFile);
        
        cmd.seq_id = Number(cmdList.length) + 1;
        cmd.category_str = CvtStr.getBulkCategoryToStr(cmd.category);
        cmd.method_str = CvtStr.getBulkMethodToStr(cmd.method);
        cmd.result_str = CvtStr.getBulkProcToStr(cmd.result);

        const sendData = new FormData();
        sendData.append('file', importFile);
        cmd.info.data = sendData;
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const handleTemplate = async (event) => {
        showProgress('circular', '파일 다운로드 중...');
        const timerId = setTimeout(() => {
            hideProgress();
        }, 20000); // 20초 후 강제 로딩 종료

        await downloadTemplate();

        hideProgress();
        clearTimeout(timerId);
    };

    const downloadTemplate = async () => {
        let cmd = CvtVnCmd.getVnDownloadMultiVnTemplateToBulkCmd();
        let ret = await applyCmd(cmd);
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.msg);
            return;
        }
    };

    const onImportDel = async () => {
        await importDelData();
    }

    const importDelData = async () => {
        let cmd = CvtVnCmd.getVnDeleteMultiVnToBulkCmd();
        let ret = await applyCmd(cmd);
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.msg);
            return;
        }
    }

    useEffect(() => {
        if (boxRef.current) {
            boxRef.current.setAttribute('inert', 'true');
        }
    }, []);

    return (
        <div>
            <div style={{fontSize:'14px', fontWeight:'bold', padding:'5px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <div style={{width:'100px', marginLeft:'15px'}}>Multi-VN</div>
                    <div style={{fontSize:'13px', fontWeight:400, whiteSpace:'nowrap'}}>Multi-VN 기반의 설정</div>
                </div>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', width:'auto'}}>
                    <div style={{width:'150px', fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <Button
                            id='ImportMultiVN'
                            variant="contained"
                            onClick={handleImport} 
                            sx={{ 
                                backgroundColor: 'white', 
                                color: 'black', 
                                boxShadow: 'none',  // 그림자 없앰
                                border: 'none',     // 테두리 없앰
                                padding: '5px 10px',  // 약간의 padding 추가
                                '&:hover': {
                                    backgroundColor: '#E1E1E1',  // hover 시 배경색 변경
                                    boxShadow: 'none'            // hover 시에도 그림자 없앰
                                },
                                fontSize:'10px',
                                fontWeight:500
                            }}
                        >
                            <FileUploadIcon sx={{ fontSize: '17px', marginRight: '5px' }} />
                            IMPORT
                        </Button>
                    </div>
                    <div style={{width:'150px', fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <Button
                            id='TemplateMultiVN'
                            variant="contained"
                            onClick={handleTemplate}
                            sx={{ 
                                backgroundColor: 'white', 
                                color: 'black', 
                                boxShadow: 'none',
                                border: 'none',
                                padding: '5px 10px',
                                '&:hover': {
                                    backgroundColor: '#E1E1E1',
                                    boxShadow: 'none'
                                },
                                fontSize:'10px',
                                fontWeight:500
                            }}
                        >
                            <GetAppIcon sx={{ fontSize: '17px', marginRight: '5px' }} />
                            TEMPLATE
                        </Button>
                    </div>
                    <div style={{width:'150px', fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <Button
                            id='DelMultiVN'
                            variant="contained"
                            onClick={onImportDel}
                            sx={{ 
                                backgroundColor: 'white', 
                                color: 'black', 
                                boxShadow: 'none',  // 그림자 없앰
                                border: 'none',     // 테두리 없앰
                                padding: '5px 10px',  // 약간의 padding 추가
                                '&:hover': {
                                    backgroundColor: '#E1E1E1',  // hover 시 배경색 변경
                                    boxShadow: 'none'            // hover 시에도 그림자 없앰
                                },
                                fontSize:'10px',
                                fontWeight:500
                            }}
                        >
                            <DeleteIcon sx={{ fontSize: '17px', marginRight: '5px' }} />
                            Multi-VN DEL
                        </Button>
                    </div>
                </div>
            </div>
            
            <Dialog 
                open={modalImport} 
                onClose={handleClose} 
                PaperProps={{
                    sx: {
                        minWidth: '500px',  // 여기서 minWidth를 설정
                    },
                }}
            >
                <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'15px'}}>
                    {dialogTitle}
                </DialogTitle>
                <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 20px'}}>
                    <Box 
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            border: '1px solid #AAAAAA',
                            borderRadius: '4px',
                            padding: '6px',
                            '&:hover': {
                                borderColor: '#5A6ABE',
                            }, 
                        }}
                        ref={boxRef}
                    >
                    <AttachFileIcon sx={{color:'#AAAAAA', fontSize:'25px'}}/>
                        <TextField
                            autoComplete="off"
                            variant="outlined"
                            fullWidth
                            onClick={handleFileUploadClick}
                            label="파일 선택"
                            value={fileName || ''}
                            InputLabelProps={{
                                shrink: Boolean(fileName), // 파일 이름이 있으면 라벨을 항상 축소된 상태로 표시
                                sx: {
                                    fontSize: '13px',
                                    transform: 'translate(14px, 2px) scale(1)', // 기본 위치
                                    '&.MuiInputLabel-shrink': {
                                        transform: 'translate(14px, -4px) scale(0.75)', // 포커스 또는 값이 있을 때 위치
                                    },
                                },
                            }}
                            InputProps={{
                                sx: {
                                    fontSize: '14px',
                                    top: fileName ? '4px' : '0px', // 파일 이름이 있을 때 4px 아래로
                                    '& .MuiInputLabel-root': {
                                        fontSize: '14px',
                                    },
                                    '& .MuiOutlinedInput-input': {
                                        padding: '0px 14px',
                                        marginTop: fileName ? '4px' : '0px', // 파일 이름이 있을 때 4px 아래로
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                        border: 'none',
                                    },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                        border: 'none',
                                    },
                                },
                            }}
                        />
                        <VisuallyHiddenInput 
                            ref={inputRef} 
                            type="file" 
                            onChange={handleFileChange}
                            accept={acceptedFileTypes.join(',')} // 배열을 문자열로 변환하여 전달
                    />
                    </Box>
                    <Typography 
                        component='div' 
                        variant="caption" 
                        display="block" 
                        sx={{ margin: '2px 0px 0px', fontSize: '13px', color: infoTextColor }}
                    >
                        {infoText}
                    </Typography>
                </DialogContent>
                <DialogActions sx={{
                    display: 'flex',            // Flexbox 사용
                    justifyContent: 'center',   // 가로 가운데 정렬
                    alignItems: 'center',        // 세로 가운데 정렬
                    padding: '20px !important',        // 내부 padding
                    paddingTop: '0px !important',        // 내부 padding
                }}>
                    <Button onClick={handleClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                        취소
                    </Button>
                    <Button
                        onClick={sendImportFile}
                        color="primary"
                        variant="contained"
                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >
                        확인
                    </Button>
                </DialogActions>
            </Dialog>
            <MultiVNImportError show={errorModal} onHide={handleImportErrorClose} title={'Multi-VN'} error={errorMessage} clear={clearForm} />
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} onImportError={handleImportError}/>
        </div>
    );
};

export default BulkMultiVNimport;