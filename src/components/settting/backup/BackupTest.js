import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, styled, TextField, Typography } from '@mui/material';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import GetAppIcon from '@mui/icons-material/GetApp';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DeleteIcon from '@mui/icons-material/Delete';
import { SnackbarAlertContext } from '../../../actions/SnackbarAlert';
import { api, api_wo_to } from '../../../api/Axios';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { ProgressContext } from '../../../actions/ProgressAlert';
import MultiVnImportError from './MultiVnImportError';
import * as XLSX from 'xlsx';

const API_PGW_URL = '/api/v1/device';
const API_VN_URL = '/api/v1/vr';

const BackupTest = () => {
    const boxRef = useRef(null);
    const inputRef = useRef(null);
    const excelRef = useRef(null);
    const [fileName, setFileName] = useState('');
    const [modalImport, setModalImport] = useState(false);
    const [modalMultiVNErr, setModalMultiVNErr] = useState(false);
    const [dialogTitle, setDialogTitle] = useState('');     // Dialog 제목 관리
    const [importFile, setImportFile] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');
    const acceptedFileTypes = ['.xlsx', '.xls', '.csv'];

    const [infoText, setInfoText] = useState('*스프레드 시트 파일을 선택해서 업로드 합니다.');
    const [infoTextColor, setInfoTextColor] = useState('inherit'); // 기본 색상

    const { showSnackbar } = useContext(SnackbarAlertContext); 
    const { showProgress, hideProgress } = useContext(ProgressContext);

    const handleImport = (event) => {
        const buttonId = event.currentTarget.id; // 버튼의 id 확인
        const titlePrefix = buttonId === 'ImportPGW' ? 'PGW' : 'VN';  // id에 따라 제목 설정
        setDialogTitle(`${titlePrefix} Import`);  // 다이얼로그 제목 설정
        setModalImport(true);  // 다이얼로그 열기
    };

    const clearForm = () => {
        setFileName('');
        setImportFile(null);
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
        showProgress('circular', '파일 업로드 중...'); // Progress 시작 (linear 또는 circular)
    
        // 파일 유효성 검사 (예: 파일이 존재하는지, 허용된 파일 형식인지 등)
        if (!importFile) {
            showSnackbar('파일을 선택해주세요.', 'error');
            hideProgress();  // Progress 숨기기
            return;
        }
    
        try {
            // 데이터를 서버에 전송
            let ret = await importData();
            
            // 서버로부터 422 오류가 반환되었는지 확인
            if (ret && ret.status === 422) {
                showSnackbar('파일 형식이 올바르지 않습니다.', 'error');
                setModalImport(false);
                setModalMultiVNErr(true);
            } else if (ret && ret.errors) {
                console.log('err.....');
                setModalImport(false);
                setModalMultiVNErr(true);
            }
        } catch (error) {
            console.error('파일 전송 중 오류 발생:', error);
            showSnackbar('파일 전송 중 오류가 발생했습니다.', 'error');
        }
    
        hideProgress();  // 로딩 종료
    };

    const handleButtonClick = () => {
        if (excelRef.current) { // inputRef가 null이 아닌지 확인
            excelRef.current.value = null; // 파일 초기화
            excelRef.current.click(); // 숨겨진 input 클릭 트리거
        } else {
            console.error("inputRef가 설정되지 않았습니다.");
        }
    };

    const excelupload = async (event) => {
        const file = event.target.files[0];
    
        if (!file) {
            console.error('파일이 없습니다.');
            return;
        }
    
        // 파일을 읽기 위한 FileReader 객체 생성
        const reader = new FileReader();
    
        reader.onload = (e) => {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
    
            // 각 시트별로 처리
            workbook.SheetNames.forEach((sheetName, sheetIndex) => {
                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }); // header: 1 -> 배열 형식으로 변환
    
                console.log(`시트: ${sheetName}`);
    
                if (jsonData.length > 0) {
                    // 첫 번째 셀이 비어있으면 해당 셀만 제외하고 나머지를 헤더로 저장
                    const headers = jsonData[2].slice(1).map(header =>
                        header === null || header === undefined || header === '' ? '' : header
                    );
    
                    // 시트 1번일 경우
                    if (sheetIndex === 0) {
                        const headerName = {
                            No: headers[0],
                            SNW_Name: headers[1],
                            IP_Address: headers[2],
                            Prefix: headers[3],
                            iDevice: headers[4],
                            SNWG_Name: headers[5],
                            Desc: headers[6],
                        };
    
                        console.log('헤더 (시트 1번):', headerName);
    
                        // 데이터 행도 헤더와 동일하게 7개 필드로 맞추고 부족한 부분을 ''로 채움
                        const dataRows = jsonData.slice(3).map(row => {
                            const filledRow = Array(headers.length).fill(''); // 헤더 길이만큼 빈 배열을 생성
                            row.slice(1).forEach((cell, index) => {
                                filledRow[index] = cell === null || cell === undefined || cell === '' ? '' : cell;
                            });
                            return filledRow;
                        });
    
                        const data = dataRows.map(row => {
                            return {
                                No: row[0],
                                SNW_Name: row[1],
                                IP_Address: row[2],
                                Prefix: row[3],
                                iDevice: row[4],
                                SNWG_Name: row[5],
                                Desc: row[6],
                            };
                        });
    
                        console.log('데이터 (시트 1번):', data);
    
                    } else if (sheetIndex === 1) { // 시트 2번일 경우
                        console.log('헤더 (시트 2번):', headers);
    
                        const dataRows = jsonData.slice(3).map(row => {
                            const filledRow = Array(headers.length).fill(''); // 헤더 길이만큼 빈 배열을 생성
                            row.slice(1).forEach((cell, index) => {
                                filledRow[index] = cell === null || cell === undefined || cell === '' ? '' : cell;
                            });
                            return filledRow;
                        });
    
                        console.log('데이터 (시트 2번):', dataRows);
                    }
                } else {
                    console.log('시트에 데이터가 없습니다.');
                }
            });
        };
    
        reader.onerror = (error) => {
            console.error('파일을 읽는 중 에러가 발생했습니다:', error);
        };
    
        // 파일 읽기 시작
        reader.readAsArrayBuffer(file);
    };
    
    const importData = async () => {
        let addr;
    
        if (dialogTitle === 'PGW Import') {
            addr = API_PGW_URL + '/import';
        } else {
            addr = API_VN_URL + '/import/multi_vn';
        }
    
        const sendData = new FormData();
        sendData.append('file', importFile);
    
        // 서버에 파일 전송 요청
        return api_wo_to.post(String(addr), sendData, {
            withCredentials: true,
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        }).then((response) => {
            if (response.data) {
                showSnackbar('파일 업로드 성공', 'success');
                handleClose();
                return response;  // 성공적인 응답 반환
            } else {
                throw new Error('failed to obtain data');
            }
        }).catch((error) => {
            // 422 오류 처리
            if (error.response && error.response.status === 422) {
                setErrorMsg(error.response.data.errors);
                return { status: 422, errors: error.response.data.errors };  // 422 상태 반환
            } else {
                console.error('Error:', error);
                return { errors: error };
            }
        });
    };

    const handleTemplate = async (event) => {
        const buttonId = event.currentTarget.id;  // 버튼의 ID를 가져옴
        let addr;
    
        if (buttonId === 'TemplatePGW') {
            addr = API_PGW_URL;
        } else if (buttonId === 'TemplateVN') {
            addr = API_VN_URL;
        }
    
        showProgress('circular', '템플릿 다운로드 중...'); // Progress 시작 (linear 또는 circular)
    
        try {
            let ret = await downloadTemplate(addr);  // 데이터 처리 함수 호출
            if (ret && ret.errors) {
                console.log('err.....');
            }
        } catch (error) {
            console.error('파일 다운로드 중 오류 발생:', error);
        } finally {
            hideProgress();  // 로딩 종료
        }
    };

    const downloadTemplate = async (addr) => {
        return api.get(String(addr) + '/excel_template', {
            withCredential: true,
            header: { 'Content-Type': 'application/json' },
            responseType: 'blob',
        }).then((response) => {
            if (response.data) {
                console.log(response.data);
                // 다운로드(서버에서 전달 받은 데이터) 받은 바이너리 데이터를 blob으로 변환합니다.
                const blob = new Blob([response.data]);
                // blob을 사용해 객체 URL을 생성합니다.
                const fileObjectUrl = window.URL.createObjectURL(blob);
                // blob 객체 URL을 설정할 링크를 만듭니다.
                const link = document.createElement('a');
                link.href = fileObjectUrl;
                link.style.display = 'none';
                // 다운로드 파일 이름을 추출하는 함수
                const extractDownloadFilename = (response) => {
                const disposition = response.headers['content-disposition'];
                const fileName = decodeURI(
                    disposition
                    .match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)[1]
                    .replace(/['"]/g, '')
                );

                return fileName;

                };
                // 다운로드 파일 이름을 지정 할 수 있습니다.
                // 일반적으로 서버에서 전달해준 파일 이름은 응답 Header의 Content-Disposition에 설정됩니다.
                link.download = extractDownloadFilename(response);

                // 다운로드 파일의 이름은 직접 지정 할 수 있습니다.
                // link.download = "sample-file.xlsx";

                // 링크를 body에 추가하고 강제로 click 이벤트를 발생시켜 파일 다운로드를 실행시킵니다.
                document.body.appendChild(link);
                link.click();
                link.remove();

                // 다운로드가 끝난 리소스(객체 URL)를 해제합니다.
                window.URL.revokeObjectURL(fileObjectUrl);
            } else {
                throw new Error('failed to obtain data');
            }
        }).catch((error) => {
            console.error('Error:', error);
            showSnackbar('템플릿 다운로드 실패', 'error');
            return { errors: error };
        });
    };

    const onImportDel = async () => {
        await importDelData();
    }

    const importDelData = async () => {
        try {
            const response = await api.delete(API_VN_URL + '/imported');
            if (response.data) {
              console.log(response.data);
            } else {
              throw new Error('failed to obtain data');
            }
        } catch (error) {
            console.log(error);
            console.log(error.response.data);
            showSnackbar(error.response.data, 'error');
        }
    }

    useEffect(() => {
        if (boxRef.current) {
            boxRef.current.setAttribute('inert', 'true');
        }
    }, []);

    return (
        <div>
            <div style={{fontSize:'14px', fontWeight:'bold', padding:'5px', display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div style={{fontSize:'13px', fontWeight:400, whiteSpace:'nowrap'}}>엑셀 파일 업로드 해보자</div>
                <Button
                    variant="contained" 
                    sx={{
                        margin:'0px 5px',
                        color:'white',
                        background:'#3F51B5', 
                        '&:hover': { backgroundColor: '#5A69BE'},
                        padding: '2px 2px',
                        minWidth: '44px',
                    }}
                    onClick={handleButtonClick}
                >
                    <FileUploadIcon sx={{fontSize:'17px'}}/>
                </Button>

                {/* 숨겨진 파일 입력 필드 */}
                <input
                    type="file"
                    ref={excelRef}
                    style={{ display: 'none' }} // input을 숨김
                    accept=".xlsx, .xls, .csv"
                    onChange={excelupload} // 파일이 선택되면 excelupload 함수 호출
                />
            </div>
            <div style={{fontSize:'14px', fontWeight:'bold', padding:'5px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <div style={{width:'100px'}}>PGW</div>
                    <div style={{fontSize:'13px', fontWeight:400, whiteSpace:'nowrap'}}>PGW 기반의 설정</div>
                </div>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', width:'auto'}}>
                    <div style={{width:'150px', fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <Button 
                            id='ImportPGW'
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
                            id='TemplatePGW'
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
                    </div>
                </div>
            </div>
            <Divider />
            <div style={{fontSize:'14px', fontWeight:'bold', padding:'5px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <div style={{width:'100px'}}>Multi-VN</div>
                    <div style={{fontSize:'13px', fontWeight:400, whiteSpace:'nowrap'}}>Multi-VN 기반의 설정</div>
                </div>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', width:'auto'}}>
                    <div style={{width:'150px', fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <Button
                            id='ImportVN'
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
                            id='TemplateVN'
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
                    gap: '20px',
                    padding: '10px !important',
                    paddingTop: '10px !important',
                    '& > :not(:first-of-type)': {
                        marginLeft: 0,
                }}}>
                    <Button
                        onClick={sendImportFile}
                        color="primary"
                        variant="contained"
                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >
                        확인
                    </Button>
                    <Button onClick={handleClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                        취소
                    </Button>
                    
                </DialogActions>
            </Dialog>

            <MultiVnImportError show={modalMultiVNErr} onHide={() => setModalMultiVNErr(false)} error={errorMsg} clear={clearForm} />
        </div>
    );
};

export default BackupTest;