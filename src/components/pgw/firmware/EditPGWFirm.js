import { Box, Button, Card, CardContent, Checkbox, Divider, Modal, TextField, Typography, styled } from '@mui/material';
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { getDvcTpStrToVal } from '../../../commons/ConvertValStr';
import { SnackbarAlertContext } from '../../../actions/SnackbarAlert';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CvtImgPgwCmd from '../../bulk_cmd/convert/img/ConvertImgPgwCmd';


const EditPGWFirm = ({ show, onHide, onRefresh, editFirmData, editStatus, onError }) => {
    const boxRef = useRef(null);
    const inputRef = useRef();
    const [fileName, setFileName] = useState('');
    const [defaultFirm, setDefaultFirm] = useState(false);
    const [deviceType, setDeviceType] = useState('');
    const [firmName, setFirmName] = useState('');
    const [firmVer, setFirmVer] = useState('');
    const [firmSize, setFirmSize] = useState('');
    const [firmDesc, setFirmDesc] = useState('');
    const [firmFile, setFirmFile] = useState(null);
    const acceptedFileTypes = ['.bin', '.tar'];

    const [infoText, setInfoText] = useState('*펌웨어를 선택해서 업로드 합니다.');
    const [infoTextColor, setInfoTextColor] = useState('inherit'); // 기본 색상

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    useEffect(() => {
        if (show) {
            if (editStatus === false){
                clearForm();
            } else {
                setFileName(editFirmData.file_name);
                setDefaultFirm(editFirmData.is_default === 1 ? true : false);
                setDeviceType(editFirmData.dvc_tp_str);
                setFirmName(editFirmData.firm_name);
                setFirmVer(editFirmData.firm_ver);
                setFirmSize(editFirmData.firm_size);
                setFirmDesc(editFirmData.firm_comment);
            }
        }
    }, [show, editStatus, editFirmData]);

    const handleFileUploadClick = () => {
        if (inputRef.current) {
            inputRef.current.click();
        }
    };

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'firmName') {
            setFirmName(value);
        } else if (id === 'firmVer') {
            setFirmVer(value); 
        } else if (id === 'firmDesc') {
            setFirmDesc(value);
        }
    };

    const handleFileChange = (event) => {
        clearForm();

        if (event.target.files.length > 0) {
            const file = event.target.files[0];

            //console.log('File selected:', file); // 파일 선택 확인

            if (validateFileType(file)) {
                //console.log('Valid file type:', file); // 유효한 파일 타입 확인
                
                // splitFirmFunction 호출 전에 상태를 초기화합니다.
                const deviceType = splitFirmFunction(file);

                if (deviceType) {
                    setFirmFile(file);
                    setFileName(file.name);

                    // 파일이 유효할 때 텍스트를 원상태로 변경
                    setInfoText('*펌웨어를 선택해서 업로드 합니다.');
                    setInfoTextColor('inherit');
                } else {
                    // 디바이스가 없을 때 경고 메시지와 색상 변경
                    setInfoText('해당하는 디바이스가 없습니다');
                    showSnackbar('해당하는 디바이스가 없습니다', 'error');
                    setInfoTextColor('red');
                }

            } else {
                //console.log('Invalid file type:', file); // 유효하지 않은 파일 타입 확인

                // 파일이 유효하지 않을 때 경고 텍스트와 색상 변경
                setInfoText('PGW 펌웨어 파일만 업로드 가능(*.bin, *.tar)');
                showSnackbar('PGW 펌웨어 파일만 업로드 가능(*.bin, *.tar)', 'error');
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

    const splitFirmFunction = (file) => {
        let arrFwName = file.name.split('_');
        let arrFwVer = arrFwName[0].split('-');
        const device = getFwDtype(arrFwVer);

        if (device) {
            setDeviceType(device);
            setFirmName(arrFwName[0]);
            setFirmVer(arrFwVer[3].substr(1, 8) + '-' + arrFwVer[4].substr(0, 5));
            setFirmSize(file.size);
        }

        return device;  // deviceType 반환 (없으면 null 반환)
    };

    const handleDefaultFirm = (event) => {
        setDefaultFirm(event.target.checked);
    };


    // VNEditState에 따라 높이를 동적으로 설정하는 스타일 객체 생성
    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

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

    const clearForm = () => {
        setFileName('');
        setDefaultFirm(false);
        setDeviceType('');
        setFirmName('');
        setFirmVer('');
        setFirmSize('');
        setFirmDesc('');
        setFirmFile(null);

        // 파일 선택 시 텍스트를 원상태로 변경
        setInfoText('*펌웨어를 선택해서 업로드 합니다.');
        setInfoTextColor('inherit');
    }

    const handleCancleButton = () => {
        clearForm();

        onHide();
    };

    const handleButtonUploadFirm = async () => {
        let jsonData = {
            firm_name: firmName,
            firm_tp: getDvcTpStrToVal(deviceType),
            firm_ver: firmVer,
            firm_size: firmSize,
            is_default: defaultFirm ? 1 : 2,
            file_name: fileName,
            firm_comment: firmDesc,
        };
        
        // 디버깅을 위해 jsonData를 콘솔에 출력
        //console.log('jsonData:', jsonData);
        //console.log('file:', firmFile);
    
        let cmdData = [];

        let cmd = {};

        cmd = CvtImgPgwCmd.getImgPgwCreateToBulkCmd(jsonData, firmFile);
        const sendData = new FormData();
        sendData.append('file', firmFile);
        sendData.append('jsonData', JSON.stringify(jsonData));
        cmd.info.data = sendData;

        cmdData.push(cmd);

        setCmdData(cmdData);
        setModalBulkCmd(true);
    };

    const handleButtonEditFirm = () => {
        let jsonData = {
            firm_id: editFirmData.firm_id,
            firm_name: firmName,
            firm_tp: getDvcTpStrToVal(deviceType),
            firm_ver: firmVer,
            firm_size: firmSize,
            is_default: defaultFirm ? 1 : 2,
            file_name: fileName,
            firm_comment: firmDesc,
            manager: editFirmData.manager,
            crt_dt: editFirmData.crt_dt,
        };
        
        // 디버깅을 위해 jsonData를 콘솔에 출력
        //console.log('jsonData:', jsonData);

        let cmdData = [];

        let cmd = {};

        cmd = CvtImgPgwCmd.getImgPgwModifyToBulkCmd(jsonData);

        cmdData.push(cmd);

        setCmdData(cmdData);
        setModalBulkCmd(true);
    }

    const getFwDtype = (arrFwVer) => {
        switch (arrFwVer[0]) {
            case 'ARA100':
            if (arrFwVer[1] === '5T') {
                return 'ARA100-5T';
            }
            return null;

            case 'ARAD100':
            if (arrFwVer[1] === '3TC') {
                return 'ARAD100-3TC';
            } else if (arrFwVer[1] === '3T') {
                return 'ARAD100-3T';
            } else if (arrFwVer[1] === '2T') {
                return 'ARAD100-2T';
            }
            return null;

            case 'ARAD200':
            if (arrFwVer[1] === '5T') {
                return 'ARAD200-5T';
            }
            return null;

            case 'ARAD900':
            if (arrFwVer[1] === '8TA') {
                return 'ARAD900-8TA';
            }
            return null;

            default:
                return null;
        }
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        onHide();
        onRefresh();
    }

    useEffect(() => {
        if (boxRef.current) {
            boxRef.current.setAttribute('inert', 'true');
        }
    }, []);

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
                    if (ModalBulkCmd) return;
                    if (editStatus === false) {
                        if (firmFile && firmName && firmVer && firmSize) {
                            e.preventDefault();
                            handleButtonUploadFirm();
                        }
                    } else {
                        e.preventDefault();
                        handleButtonEditFirm();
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
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                            {
                                editStatus ? "펌웨어 수정" : '펌웨어 추가'
                            }
                        </div>
                    </div>
                    <div style={{ padding: 20, overflowY: 'auto', width: 550, maxWidth:800 }}>
                        <div>
                            <CardContent sx={{padding:'0px !important'}}>
                                {
                                    editStatus === false ? (
                                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                            <div style={{minWidth:'120px',paddingBottom:'5px', fontSize:'14px'}}>파일 추가</div>
                                            <div style={{width:'100%'}}>
                                                <Box 
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        borderBottom: '1px solid #AAAAAA',
                                                        padding: '8px 8px 2px 0px',
                                                        cursor: 'pointer',
                                                        '&:hover': {
                                                            cursor: 'pointer', // hover 시에도 pointer 유지
                                                            borderColor: '#5A6ABE',
                                                        }, 
                                                    }}
                                                    ref={boxRef}
                                                >
                                                    <AttachFileIcon sx={{color:'#999999', fontSize:'25px'}}/>
                                                    <TextField
                                                        autoComplete="off"
                                                        variant="outlined"
                                                        fullWidth
                                                        onClick={handleFileUploadClick}
                                                        value={fileName || ''}
                                                        sx={{
                                                            cursor: 'pointer',
                                                                '&:hover': {
                                                                    cursor: 'pointer', // hover 시에도 pointer 유지
                                                                }, 
                                                        }}
                                                        InputLabelProps={{
                                                            shrink: Boolean(fileName), // 파일 이름이 있으면 라벨을 항상 축소된 상태로 표시
                                                            sx: {
                                                                transform: 'translate(14px, 4px) scale(1)', // 기본 위치
                                                                '&.MuiInputLabel-shrink': {
                                                                    transform: 'translate(14px, -8px) scale(0.75)', // 포커스 또는 값이 있을 때 위치
                                                                },
                                                            },
                                                        }}
                                                        InputProps={{
                                                            sx: {
                                                                fontSize: '13px',
                                                                '& .MuiInputLabel-root': {
                                                                    fontSize: '13px',
                                                                },
                                                                '& .MuiOutlinedInput-input': {
                                                                    padding: '0px 4px',
                                                                    marginTop: fileName ? '0px' : '0px', // 파일 이름이 있을 때 4px 아래로
                                                                    cursor: 'pointer',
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
                                                    sx={{ margin: '2px 0px 8px', fontSize: '13px', color: infoTextColor }}
                                                >
                                                    {infoText}
                                                </Typography>
                                            </div>
                                        </div>
                                    ) : null
                                }
                                <Divider sx={{ margin: '10px 0px' }} />
                                <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '2px 0px 2px', fontSize:'14px' }}>
                                    <div>
                                        기본 펌웨어
                                    </div>
                                    <Checkbox
                                        color="primary"
                                        checked={defaultFirm}
                                        onChange={handleDefaultFirm}
                                        sx={{
                                            '&.Mui-checked': {
                                                color: '#171C61', // 원하는 색상
                                            },
                                            '& .MuiSvgIcon-root': {
                                                fontSize: 24, // 아이콘 크기 조절
                                            },
                                        }}
                                    />
                                </Typography>
                                <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', padding: '10px 0px', fontSize:'14px' }}>
                                    <div style={{minWidth:'120px',paddingBottom:'5px', fontSize:'14px'}}>디바이스 타입</div>
                                    <TextField
                                        autoComplete="off"
                                        variant="standard" // ← 아웃라인 대신 밑줄만
                                        fullWidth
                                        value={deviceType || ''}
                                        InputProps={{
                                            readOnly: true,
                                            disableUnderline: true, // 기본 언더라인 제거
                                            sx: {
                                                fontSize: '14px',
                                                '& .MuiInput-input': {
                                                    padding: '0px 14px 5px 2px',
                                                    marginTop: deviceType ? '0px' : '0px',
                                                    color: 'inherit',
                                                },
                                                // 밑줄을 대쉬선으로 커스텀
                                                borderBottom: '1px dashed #AAAAAA',
                                            },
                                        }}
                                        InputLabelProps={{
                                            shrink: Boolean(deviceType),
                                            sx: {
                                                color: 'inherit',
                                            },
                                        }}
                                    />
                                </Typography>
                                <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', padding: '10px 0px', fontSize:'14px' }}>
                                    <div style={{minWidth:'120px',paddingBottom:'5px', fontSize:'14px'}}>명칭</div>
                                    <TextField
                                        id='firmName'
                                        autoComplete="off"
                                        variant="standard"
                                        fullWidth
                                        value={firmName || ''}
                                        onChange={handleChange}
                                        InputProps={{
                                            sx: {
                                                fontSize: '14px',
                                                '& .MuiInput-input': {
                                                    padding: '0px 14px 5px 2px',
                                                    marginTop: firmName ? '0px' : '0px',
                                                    color: 'inherit', // 기본 색상 유지
                                                },
                                            },
                                        }}
                                        InputLabelProps={{
                                            shrink: Boolean(firmName), // 값이 있을 때 라벨을 항상 축소된 상태로 표시
                                            sx: {
                                                color: 'inherit', // 기본 색상 유지
                                            },
                                        }}
                                    />
                                </Typography>
                                <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', padding: '10px 0px', fontSize:'14px' }}>
                                    <div style={{minWidth:'120px',paddingBottom:'5px', fontSize:'14px'}}>버전</div>
                                    <TextField
                                        id='firmVer'
                                        autoComplete="off"
                                        variant="standard"
                                        fullWidth
                                        value={firmVer || ''}
                                        onChange={handleChange}
                                        InputProps={{
                                            sx: {
                                                fontSize: '14px',
                                                '& .MuiInput-input': {
                                                    padding: '0px 14px 5px 2px',
                                                    marginTop: firmVer ? '0px' : '0px',
                                                    color: 'inherit', // 기본 색상 유지
                                                },
                                            },
                                        }}
                                        InputLabelProps={{
                                            shrink: Boolean(firmVer), // 값이 있을 때 라벨을 항상 축소된 상태로 표시
                                            sx: {
                                                color: 'inherit', // 기본 색상 유지
                                            },
                                        }}
                                    />
                                </Typography>
                                {
                                    editStatus ? (
                                        <>
                                            <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', padding: '10px 0px', fontSize:'14px' }}>
                                                <TextField
                                                    id='firmPath'
                                                    autoComplete="off"
                                                    variant="standard"
                                                    fullWidth
                                                    value={fileName || ''}
                                                    disabled
                                                    InputProps={{
                                                        sx: {
                                                            fontSize: '14px',
                                                            cursor: 'not-allowed', // 금지 커서 스타일 추가
                                                            '& .MuiInput-input': {
                                                                padding: '0px 14px 5px 2px',
                                                                marginTop: fileName ? '0px' : '0px',
                                                                color: 'inherit', // 기본 색상 유지
                                                            },
                                                            '&:hover .MuiInput-input': {
                                                                cursor: 'not-allowed', // 호버 시 금지 커서 유지
                                                            },
                                                        },
                                                    }}
                                                    InputLabelProps={{
                                                        shrink: Boolean(fileName), // 값이 있을 때 라벨을 항상 축소된 상태로 표시
                                                        sx: {
                                                            color: 'inherit', // 기본 색상 유지
                                                        },
                                                    }}
                                                />
                                            </Typography>
                                        </>
                                    ) : (null)
                                }
                                <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', padding: '10px 0px', fontSize:'14px' }}>
                                    <div style={{minWidth:'120px',paddingBottom:'5px', fontSize:'14px'}}>파일 크기</div>
                                    <TextField
                                        id='firmSize'
                                        autoComplete="off"
                                        variant="standard"
                                        fullWidth
                                        value={firmSize || ''}
                                        InputProps={{
                                            readOnly: true,
                                            disableUnderline: true, // 기본 언더라인 제거
                                            sx: {
                                                fontSize: '14px',
                                                '& .MuiInput-input': {
                                                    padding: '0px 14px 5px 2px',
                                                    marginTop: firmSize ? '0px' : '0px',
                                                    color: 'inherit',
                                                },
                                                // 밑줄을 대쉬선으로 커스텀
                                                borderBottom: '1px dashed #AAAAAA',
                                            },
                                        }}
                                        InputLabelProps={{
                                            shrink: Boolean(firmSize),
                                            sx: {
                                                color: 'inherit',
                                            },
                                        }}
                                    />
                                </Typography>
                                <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', padding: '10px 0px', fontSize:'14px' }}>
                                    <div style={{minWidth:'120px',paddingBottom:'5px', fontSize:'14px'}}>설명</div>
                                    <TextField
                                        id='firmDesc'
                                        autoComplete="off"
                                        variant="standard"
                                        fullWidth
                                        value={firmDesc || ''}
                                        onChange={handleChange}
                                        InputProps={{
                                            notched: Boolean(firmDesc), // 값이 있을 때 notched 상태로 설정
                                            sx: {
                                                fontSize: '14px',
                                                '& .MuiInput-input': {
                                                    color: 'inherit', // 기본 색상 유지
                                                    boxSizing: 'border-box', // 패딩을 포함하여 높이 계산
                                                },
                                                '& .MuiInput-notchedOutline': {
                                                    borderColor: 'inherit',
                                                },
                                            },
                                        }}
                                        InputLabelProps={{
                                            sx: {
                                                color: 'inherit', // 기본 색상 유지
                                                transform: firmDesc ? 'translate(14px, -6px) scale(0.75)' : 'translate(14px, 14px) scale(1)', // 값에 따른 위치 변경
                                                '&.Mui-focused': {
                                                    transform: 'translate(14px, -6px) scale(0.75)', // 포커스 시 위치
                                                },
                                                backgroundColor: 'white', // 라벨 배경색을 설정하여 보더와 겹치지 않도록 함
                                                padding: '0 8px', // 라벨의 양쪽에 패딩을 추가하여 보더와의 간격을 유지
                                                display: 'block', // 라벨을 블록 요소로 설정하여 전체 너비를 차지하도록 함
                                                
                                            },
                                        }}
                                    />
                                </Typography>
                            </CardContent>
                        </div>
                    </div>
                    <Divider />
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                        {
                            editStatus === false ? (
                            <Button
                                variant="contained"
                                onClick={handleButtonUploadFirm}
                                disabled={!(firmFile && firmName && firmVer && firmSize)}
                                sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            >
                                확인
                            </Button>
                            ) : (
                            <Button
                                variant="contained"
                                onClick={handleButtonEditFirm}
                                sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            >
                                확인
                            </Button>
                            )
                        }
                        <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                        
                        <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default EditPGWFirm;