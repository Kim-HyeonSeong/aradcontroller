import React, { useContext, useRef, useState } from 'react';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import GetAppIcon from '@mui/icons-material/GetApp';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import EditIcon from '@mui/icons-material/Edit';
import AssignmentIcon from '@mui/icons-material/Assignment';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import { v4 as uuidv4 } from 'uuid';
import { SnackbarAlertContext } from '../../../../../actions/SnackbarAlert';
import { ProgressContext } from '../../../../../actions/ProgressAlert';
import * as XLSX from 'xlsx';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Step, StepLabel, Stepper, styled, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tabs, TextField, Typography } from '@mui/material';
import * as CvtStr from '../../../../../commons/ConvertValStr'
import * as CstDef from '../../../../../commons/CstDef';
import { checkRuleIpPrefix } from '../../../../../commons/InputRules';
import SesstionError from '../../../../cards/SesstionError';
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';
import { applyCmd } from '../../../../bulk_cmd/api/ApplyCmdList';
import * as CvtSnwgCmd from '../../../../bulk_cmd/convert/snw/ConvertServiceNetworkGroupCmd';
import * as CvtSnwCmd from '../../../../bulk_cmd/convert/snw/ConvertServiceNetworkCmd';

const SNW_SHEET1 = '1_ServiceNetwork_Group';
const SNW_SHEET2 = '2_ServiceNetwork';
const SNW_SHEET3 = '3_SNWG_SNW_Mapping_Table';


const steps = ['파일 업로드', 'Service Network Group', 'Service Network', 'Service Network 맵핑'];

const stepIcons = [
    <EditIcon sx={{fontSize:15}}/>,
    <AssignmentIcon sx={{fontSize:15}}/>,
    <AssignmentIcon sx={{fontSize:15}}/>,
    <AssignmentIcon sx={{fontSize:15}}/>,
];

const StepIcon = ({ icon, active, completed }) => {
    return (
        <Box 
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 25, height: 25,
                borderRadius: '50%',
                backgroundColor: active || completed ? '#171C61' : '#E0E0E0',
                color: 'white',
            }}
        >
            {stepIcons[icon - 1]}
        </Box>
    );
};

function TabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`tabpanel-${index}`}
            aria-labelledby={`tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 2, width:'100%', boxSizing: 'border-box'}}>
                    {children}
                </Box>
            )}
        </div>
    );
}
  
TabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.number.isRequired,
    value: PropTypes.number.isRequired,
};

function a11yProps(index) {
    return {
      id: `vertical-tab-${index}`,
      'aria-controls': `vertical-tabpanel-${index}`,
    };
}


const BulkSNWimport = () => {
    const boxRef = useRef(null);
    const inputRef = useRef(null);
    const [fileName, setFileName] = useState('');
    const [modalImport, setModalImport] = useState(false);
    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [warningError, setWarningError] = useState(false);
    const [uploadComplete, setUploadComplete] = useState(false);
    const [dialogTitle, setDialogTitle] = useState('');     // Dialog 제목 관리
    const [importFile, setImportFile] = useState(null);

    const [infoText, setInfoText] = useState('*스프레드 시트 파일을 선택해서 업로드 합니다.');
    const [infoTextColor, setInfoTextColor] = useState('inherit'); // 기본 색상
    const [activeStep, setActiveStep] = useState(0);
    const [skipped, setSkipped] = useState(new Set());

    const [value, setValue] = useState(0);
    const [snwData, setSnwData] = useState([]);
    const [snwgData, setSnwgData] = useState([]); // 트리 구조를 저장할 상태
    const [snwMapData, setSnwMapData] = useState([]); // SNW 맵 데이터를 저장할 상태
    const [expandedIds, setExpandedIds] = useState(['0']);// 트리 확장 상태 관리
    const [hasErrorSNW, setHasErrorSNW] = useState(false); // 에러 상태 여부를 추적
    const [hasErrorSNWG, setHasErrorSNWG] = useState(false); // 에러 상태 여부를 추적
    const [hasErrorMAP, setHasErrorMAP] = useState(false); // 에러 상태 여부를 추적

    const [snwGroupExcel, setSnwGroupExcel] = useState([]);
    const [snwExcel, setSnwExcel] = useState([]);
    const [snwMapExcel, setSnwMapExcel] = useState([]);

    const [cmdData, setCmdData] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const [pageSNW, setPageSNW] = useState(0);
    const [rowsPerPageSNW, setRowsPerPageSNW] = useState(50);
    const [pageMap, setPageMap] = useState(0);
    const [rowsPerPageMap, setRowsPerPageMap] = useState(50);

    const { showSnackbar } = useContext(SnackbarAlertContext); 
    const { showProgress, hideProgress } = useContext(ProgressContext);
    
    const acceptedFileTypes = ['.xlsx', '.xls', '.csv'];

    const displayData = rowsPerPage === -1 ? snwGroupExcel : snwGroupExcel.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    const displayDataSNW = (rowsPerPageSNW === -1 ? snwExcel : snwExcel.slice(pageSNW * rowsPerPageSNW, pageSNW * rowsPerPageSNW + rowsPerPageSNW));
    const displayDataMap = (rowsPerPageMap === -1 ? snwMapExcel : snwMapExcel.slice(pageMap * rowsPerPageMap, pageMap * rowsPerPageMap + rowsPerPageMap));

    const handleImport = (event) => {
        setImportFile(null); // 파일 초기화
        setFileName(''); // 파일 이름 초기화
        const titlePrefix = 'SNW';  // id에 따라 제목 설정
        setDialogTitle(`${titlePrefix} Upload`);  // 다이얼로그 제목 설정
        setModalImport(true);  // 다이얼로그 열기
    };

    const clearForm = () => {
        setFileName('');
        setImportFile(null);
        // 파일 선택 시 텍스트를 원상태로 변경
        setInfoText('*스프레드 시트 파일을 선택해서 업로드 합니다.');
        setInfoTextColor('inherit');
    }

    const handleChange = (event, newValue) => {
        setValue(newValue);

        setPage(0); // 페이지 리셋
        setPageSNW(0); // 페이지 리셋
        setPageMap(0); // 페이지 리셋
        setRowsPerPage(50); // 페이지당 행 수 리셋
        setRowsPerPageSNW(50); // 페이지당 행 수 리셋
        setRowsPerPageMap(50); // 페이지당 행 수 리셋
    };
    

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

    const convertString = (val) => {
        let str = val ? val : '';
        return String(str);
    }

    const sendUploadFile = async () => {
        if (!importFile) {
            console.error('파일이 없습니다.');
            return;
        }
    
        showProgress('circular', '파일 업로드 중...'); // Progress 시작
    
        const reader = new FileReader();

        reader.onload = (e) => {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });

            // 시트명 검증: SNW_SHEET1, 2, 3이 모두 포함되어 있는지 확인
            const sheetNames = workbook.SheetNames;
            if (!sheetNames.includes(SNW_SHEET1) || !sheetNames.includes(SNW_SHEET2) || !sheetNames.includes(SNW_SHEET3)) {
                setErrorModal(true);
                setErrorMessage('잘못된 엑셀 파일입니다.');
                hideProgress();
                return;
            }

            workbook.SheetNames.forEach((sheetName) => {
                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
                if (jsonData.length > 0) {
                    const headers = jsonData[2].slice(1).map(header =>
                        header === null || header === undefined || header === '' ? '' : header
                    );
    
                    if (sheetName === SNW_SHEET1) {
                        const dataRows = jsonData.slice(3).map(row => {
                            const filledRow = Array(headers.length).fill('');
                            row.slice(1).forEach((cell, index) => {
                                filledRow[index] = cell === null || cell === undefined || cell === '' ? '' : cell;
                            });
                            return filledRow;
                        });
    
                        const filteredData = [];
                        for (const row of dataRows) {
                            if (!row[1]) break; // Group_Name이 비어있으면 중단
                            filteredData.push({
                                id: convertString(row[0]),
                                snwg_name: convertString(row[1]),
                                desc: convertString(row[2]),
                            });
                        }
    
                        setSnwGroupExcel(filteredData); // 상태 업데이트
                        console.log('데이터 (시트 1번):', filteredData);
                    } else if (sheetName === SNW_SHEET2) {
                        const dataRows = jsonData.slice(3).map(row => {
                            const filledRow = Array(headers.length).fill('');
                            row.slice(1).forEach((cell, index) => {
                                filledRow[index] = cell === null || cell === undefined || cell === '' ? '' : cell;
                            });
                            return filledRow;
                        });
    
                        const filteredData = [];
                        for (const row of dataRows) {
                            if (!row[1]) break; // Group_Name이 비어있으면 중단
                            filteredData.push({
                                id: convertString(row[0]),
                                snw_name: convertString(row[1]),
                                type_str: convertString(row[2]),
                                value: convertString(row[3]),
                                idf_str: convertString(row[4]),
                                desc: convertString(row[5]),
                            });
                        }

                        setSnwExcel(filteredData); // 상태 업데이트
                        console.log('데이터 (시트 2번):', filteredData);
                    } else if (sheetName === SNW_SHEET3) {
                        const dataRows = jsonData.slice(3).map(row => {
                            const filledRow = Array(headers.length).fill('');
                            row.slice(1).forEach((cell, index) => {
                                filledRow[index] = cell === null || cell === undefined || cell === '' ? '' : cell;
                            });
                            return filledRow;
                        });

                        const filteredData = [];
                        for (const row of dataRows) {
                            if (!row[1]) break; // Group_Name이 비어있으면 중단

                            let data = {
                                id: convertString(row[0]),
                                snwg_name: convertString(row[1]),
                                snw_name: convertString(row[2]),
                            }

                            filteredData.push(data);
                        }
                        setSnwMapExcel(filteredData); // 상태 업데이트
                    }
                } else {
                    // 시트에 데이터가 없을 때 처리
                    setErrorModal(true);
                    setErrorMessage('선택한 파일에 데이터가 없습니다.');
                }
            });
        };
    
        reader.onerror = (error) => {
            // 파일 읽기 중 에러가 발생했을 때 처리
            setErrorModal(true);
            setErrorMessage('파일을 읽는 중 에러가 발생했습니다.');
        };
    
        reader.readAsArrayBuffer(importFile);

        hideProgress(); // 로딩 종료
        setUploadComplete(true); // 업로드 완료
        setModalImport(false); // 다이얼로그 닫기
    }

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setRowsPerPage(newRowsPerPage);
        setPage(0); // 페이지 리셋
    };

    const handleChangePageSNW = (event, newPage) => {
        setPageSNW(newPage);
    };

    const handleChangeRowsPerPageSNW = (event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setRowsPerPageSNW(newRowsPerPage);
        setPageSNW(0); // 페이지 리셋
    };

    const handleChangePageMap = (event, newPage) => {
        setPageMap(newPage);
    };

    const handleChangeRowsPerPageMap = (event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setRowsPerPageMap(newRowsPerPage);
        setPageMap(0); // 페이지 리셋
    };

    //스텝관련 함수
    const isStepOptional = (step) => {
        return step === 1;
    };
    
    const isStepSkipped = (step) => {
        return skipped.has(step);
    };
    
    const handleNext = () => {
        let newSkipped = skipped;
        if (isStepSkipped(activeStep)) {
            newSkipped = new Set(newSkipped.values());
            newSkipped.delete(activeStep);
        }
    
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
        setSkipped(newSkipped);
    };
    
    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);

        clearForm();
        handleReset();
    }

    const handleReset = () => {
        setActiveStep(0);
        setValue(0);

        // 데이터 초기화
        setSnwData([]);
        setSnwgData([]);
        setSnwMapData([]);
        setSnwGroupExcel([]);
        setSnwExcel([]);
        setSnwMapExcel([]);
        setHasErrorSNW(false);
        setHasErrorSNWG(false);
        setHasErrorMAP(false);
        setExpandedIds(['0']);
        setFileName('');
        setImportFile(null);
        setUploadComplete(false);
        setInfoText('*스프레드 시트 파일을 선택해서 업로드 합니다.');
        setInfoTextColor('inherit');
        setPage(0);
        setRowsPerPage(50);
        setPageSNW(0);
        setRowsPerPageSNW(50);
        setWarningError(false);
        setErrorMessage('');
    };

    const handleNextStep = async () => {
        if (activeStep === 0) {
            //await getAllPolicyGroup(); // policyGroup이 업데이트되면 useEffect에서 checkGroupData가 호출됩니다.
            await getAllSNWGroup();
        }
        if (activeStep === 1) {
            await getAllSNW();
        }
        if (activeStep === 2) {
            checkMap();
        }
        if (activeStep === 3) {
            buildCmdList();
            return; // handleNext() 실행을 중단
        }
        handleNext();

        setPage(0); // 페이지 리셋
        setPageSNW(0); // 페이지 리셋
        setPageMap(0); // 페이지 리셋
        setRowsPerPage(50); // 페이지당 행 수 리셋
        setRowsPerPageSNW(50); // 페이지당 행 수 리셋
        setRowsPerPageMap(50); // 페이지당 행 수 리셋
    };

    const handleTemplate = async () => {
        showProgress('circular', '파일 다운로드 중...');
        const timerId = setTimeout(() => {
            hideProgress();
        }, 20000); // 20초 후 강제 로딩 종료

        await downloadTemplate();

        hideProgress();
        clearTimeout(timerId);
    };

    const downloadTemplate = async (addr) => {
        let cmd = CvtSnwCmd.getSnwDownloadBulkTemplateToBulkCmd();
        let ret = await applyCmd(cmd);
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.msg);
            return;
        }
    };

    const getAllSNWGroup = async () => {
        let cmd = CvtSnwgCmd.getSnwgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.msg);
            setHasErrorSNWG(true);
            return;
        }

        if (ret.data !== null) {
            checkSnwg(ret.data);
        }

        setSnwgData(ret.data);
    }

    const checkSnwg = (data) => {
        let snwgData = [];
        for (let snwg of snwGroupExcel) {
            let item = {
                id: snwg.id,
                snwg_id: null,
                snwg_name: snwg.snwg_name,
                snwg_desc: snwg.desc,
            }

            let ret_snwg = existSnwgName(data, snwg.snwg_name);

            if (ret_snwg.exist) {
                item.snwg_id = ret_snwg.id;
            }

            item.valid = true;
            item.add = true;

            if (item.valid) {
                if (item.snwg_id) {
                    item.add = false;
                    item.result = '정상: SNW 그룹이 존재 합니다.(skip)';
                } else {
                    item.snwg_id = uuidv4(); // id 생성
                    item.result = '정상';
                }
            } else {
                item.result = '에러';
                setHasErrorSNWG(true);
            }
            snwgData.push(item);
        }

        setSnwGroupExcel(snwgData);
    }

    const existSnwgName = (data, val) => {
        for (let snwg of data) {
            if (snwg.svc_ntwk_group.name === val) {
                return { exist: true, id: snwg.svc_ntwk_group.id };
            }
        }
        return { exist: false, id: null };
    }

    const getAllSNW = async () => {
        let cmd = CvtSnwCmd.getSnwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.msg);
            setHasErrorSNW(true);
            return;
        }

        if (ret.data !== null) {
            checkSnw(ret.data);
        }

        setSnwData(ret.data);
    }

    const checkSnw = (data) => {
        let snwData = [];
        for (let snw of snwExcel) {
            let item = {
                id: snw.id,
                snw_id: uuidv4(),
                snw_name: snw.snw_name,
                type_str: snw.type_str,
                type: CvtStr.getStrToSnwType(snw.type_str),
                value: snw.value,
                idf_str: snw.idf_str,
                idf: CvtStr.getStrToSnwIdeviceFwd(snw.idf_str),
                desc: snw.desc,
            }

            item.snw_name_valid = checkValidSnwName(data, item.snw_name);
            item.type_valid = checkValidType(item.type);
            item.value_valid = checkValidValue(item.type, item.value);
            item.idf_valid = checkValidIdf(item.idf);
            item.desc_valid = checkValidDesc(data, item.desc);
            item.valid = checkValidRow(item);
            item.result = item.valid === true ? '정상' : '에러';
            snwData.push(item);
        }

        setSnwExcel(snwData);
    }

    const checkValidSnwName = (data, val) => {
        for (let snw of data) {
            if (snw.name === val) {
            return false;
            }
        }
        return true;
    }

    const checkValidType = (val) => {
        if (val === CstDef.SNW_TYPE_IP_PREFIX) {
            return true;
        } else {
            return false;
        }
    }

    const checkValidValue = (type, value) => {
        if (type === CstDef.SNW_TYPE_IP_PREFIX) {
            let val = checkRuleIpPrefix(value);
            return val.ret;
        } else {
            return false;
        }
    }

    const checkValidIdf = (val) => {
        let idf_str = CvtStr.getSnwIdeviceFwdToStr(val);
        if (idf_str === 'other') {
            return false;
        }
        return true;
    }

    const checkValidDesc = (val) => {
        if (val) {
        }
        return true;
    }

    const checkValidRow = (data) => {
        if (
            data.snw_name_valid !== true ||
            data.type_valid !== true ||
            data.value_valid !== true ||
            data.idf_valid !== true ||
            data.desc_valid !== true
        ) {
            setHasErrorSNW(true);
            return false;
        }
        return true;
    }

    const checkMap = () => {
        let snwMapData = [];

        for (let map of snwMapExcel) {
            let ret = {};

            let item = {
                id: map.id,
                snwg_name: map.snwg_name,
                snw_name: map.snw_name,
            };

            ret = checkValidSnwgName(item.snwg_name);
            item.snwg_name_valid = ret.snwg_name_valid;
            item.snwg_id = ret.snwg_name_id;
            const snwRet = checkValidSnwMapName(item.snwg_name, item.snw_name);
            item.snw_name_valid = snwRet.snw_name_valid;
            item.snw_id = snwRet.snw_id;

            item.valid = checkValidRowMap(item);
            item.result = item.valid === true ? '정상' : '에러';
            snwMapData.push(item);
        }

        setSnwMapExcel(snwMapData);
    }

    const checkValidSnwMapName = (snwgName, val) => {
        if (val === '') {
            return { snw_name_valid: true, snw_id: null };
        }

        // snwg_name + snw_name 조합 중복 체크
        const dupCount = snwMapExcel.filter(
            m => m.snwg_name === snwgName && m.snw_name === val
        ).length;
        if (dupCount > 1) {
            return { snw_name_valid: false, snw_id: null };
        }

        for (let snw of snwExcel) {
            if (snw.snw_name === val) {
                return { snw_name_valid: true, snw_id: snw.snw_id };
            }
        }
        return { snw_name_valid: false, snw_id: null };
    }


    const checkValidSnwgName = (val) => {
        for (let snwg of snwGroupExcel) {
            if (snwg.snwg_name === val) {
                return { snwg_name_valid: true, snwg_name_id: snwg.snwg_id };
            }
        }
        return { snwg_name_valid: false, snwg_name_id: -1 };
    }

    const checkValidRowMap = (data) => {
        if (data.snwg_name_valid !== true || data.snw_name_valid !== true) {
            setHasErrorMAP(true);
            return false;
        }
        return true;
    }

    const buildCmdList = () => {
        let cmdList = [];

        createCmdListSnwg(cmdList);
        createCmdListSnw(cmdList);
        createCmdListMapSnwg(cmdList);

        setCmdData(cmdList);
        setModalBulkCmd(true); // 명령어 모달 열기
    }

    const createCmdListSnwg = (cmdList) => {
        console.log('SNW Group 데이터:', snwGroupExcel);

        if (snwGroupExcel.length === 0) {
            return;
        }

        const processedNames = new Set();

        for (let snwg of snwGroupExcel) {
            if (snwg.add !== true) {
                continue;
            }
            // snwg_name 중복 시 첫 번째만 처리
            if (processedNames.has(snwg.snwg_name)) {
                continue;
            }
            processedNames.add(snwg.snwg_name);

            let sendData = buildSnwgSendData(snwg);
            let cmd = CvtSnwgCmd.getSnwgCreateToBulkCmd(sendData);
            cmdList.push(cmd);
        }
    } 

    const buildSnwgSendData = (snwg) => {
        let svc_ntwk_group = {
            id: snwg.snwg_id,
            name: snwg.snwg_name,
            desc: snwg.snwg_desc,
        };
        let snw_list = [];
        return { svc_ntwk_group: svc_ntwk_group, snw_list: snw_list };
    }

    const createCmdListSnw = (cmdList) => {
        console.log('SNW 데이터:', snwExcel);

        if (snwExcel.length === 0) {
            return;
        }

        for (let snw of snwExcel) {
            let sendData = buildSnwSendData(snw);
            let cmd = CvtSnwCmd.getSnwCreateToBulkCmd(sendData);
            cmdList.push(cmd);
        }
    }

    const buildSnwSendData = (snw) => {
        let data = {
            id: snw.snw_id,
            name: snw.snw_name,
            type: Number(snw.type),
            value: snw.value,
            idf: Number(snw.idf),
            desc: snw.desc,
        };
        return data;
    }

    const createCmdListMapSnwg = (cmdList) => {
        console.log('SNW Group 맵 데이터:', snwMapExcel);

        if (snwMapExcel.length === 0) {
            return;
        }

        // snwg_name 기준으로 그룹화
        const groupMap = new Map();
        for (const map of snwMapExcel) {
            if (map.result !== '정상') continue;
            if (!groupMap.has(map.snwg_name)) {
                groupMap.set(map.snwg_name, { snwg_id: map.snwg_id, snwg_name: map.snwg_name, rows: [] });
            }
            groupMap.get(map.snwg_name).rows.push(map);
        }

        for (const [, group] of groupMap) {
            const id_list = buildMapSendData(group.rows);

            const data = {
                snwg_id : group.snwg_id,
                snwg_name : group.snwg_name,
                id_list,
            };

            let cmd = CvtSnwgCmd.getSnwgMapSnwListToBulkCmdImport(data);
            cmdList.push(cmd);
        }
    }

    const buildMapSendData = (rows) => {
        const id_list = [];
        for (const row of rows) {
            if (row.snw_id) {
                id_list.push(row.snw_id);
            }
        }
        return id_list;
    }

    return (
         <div style={{padding:'20px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column'}}>
            <Box sx={{ width:'100%' }}>
                <Stepper activeStep={activeStep}>
                    {steps.map((label, index) => {
                        const stepProps = {};
                        const labelProps = {
                            StepIconComponent: StepIcon,
                            optional: (
                                <Typography variant="caption" sx={{color : activeStep > index || activeStep === index ? '#171C61' : 'text.secondary'}}>
                                    {index === 0 ? "파일 내용" : index === 1 ? "유효성 체크" : "유효성 체크"}
                                </Typography>
                            ),
                        };

                        if (isStepSkipped(index)) {
                            stepProps.completed = false;
                        }

                        return (
                            <Step key={label} {...stepProps}>
                                <StepLabel
                                    {...labelProps}
                                    sx={{
                                        '& .MuiStepLabel-label': {
                                            color: activeStep >= index ? '#171C61' : 'text.secondary',
                                            fontWeight: activeStep >= index ? 500 : 'normal', // font-weight 조정
                                        },
                                        '& .MuiStepLabel-label.Mui-active': {
                                            color: '#171C61', // active 상태일 때 색상 강제 지정
                                            fontWeight: 500,  // active 상태일 때 font-weight 설정
                                        },
                                        '& .MuiStepLabel-label.Mui-completed': {
                                            color: '#171C61', // completed 상태일 때 색상 강제 지정
                                            fontWeight: 500,  // completed 상태일 때 font-weight 설정
                                        },
                                    }}
                                >
                                    {label}
                                </StepLabel>
                            </Step>
                        );
                    })}
                </Stepper>
                <Divider sx={{marginTop:'20px'}}/>
            </Box>
            <Box sx={{ width:'100%', padding:'20px', paddingBottom:'0px', boxSizing: 'border-box', flex: 1, overflow: 'auto'}}>
                {activeStep === 0 && (
                    <>
                        <div style={{fontSize:'14px', fontWeight:'bold', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                <div style={{width:'110px', fontWeight:600, padding:'4px 8px', whiteSpace:'nowrap',}}>Service Network</div>
                                <div style={{fontSize:'13px', fontWeight:400, whiteSpace:'nowrap', padding:'4px 8px'}}>파일을 업로드해서 정책 설정</div>
                            </div>
                            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', width:'auto'}}>
                                <div style={{width:'150px', fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    <Button 
                                        id='Import_SNW'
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
                                        UPLOAD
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
                            </div>
                        </div>
                        <Divider />
                        <Box
                            sx={{ flexGrow: 1, bgcolor: 'background.paper', display: 'flex', width: '100%', overflow: 'hidden' }}
                        >
                            <Tabs
                                orientation="vertical"
                                variant="scrollable"
                                value={value}
                                onChange={handleChange}
                                aria-label="Vertical tabs example"
                                sx={{
                                    width:'auto',
                                    flexShrink: 0, // Tabs가 줄어들지 않도록 설정
                                    borderRight: 1,
                                    borderColor: 'divider',
                                    overflow: 'visible',
                                    position: 'sticky',      // 화면에서 고정되도록 설정
                                    '& .Mui-selected': {
                                        color: 'black', // 선택된 탭 글씨색을 검정색으로
                                    },
                                    '& .MuiTabs-indicator': {
                                        backgroundColor: 'black', // 인디케이터 색을 검정색으로
                                    },
                                }}
                                TabIndicatorProps={{
                                    style: {
                                        backgroundColor: 'black', // 선택된 인디케이터 색상 설정
                                    },
                                }}
                            >
                                <Tab label="서비스네트워크 그룹" {...a11yProps(0)} sx={{padding: '12px 8px',}}/>
                                <Tab label="서비스네트워크" {...a11yProps(1)} sx={{padding: '12px 8px',}}/>
                                <Tab label="매핑" {...a11yProps(2)} sx={{padding: '12px 8px',}}/>
                            </Tabs>
                            <TabPanel value={value} index={0} style={{ 
                                width: 'calc(100% - 110px)', // Tabs 너비만큼 빼기
                                minWidth: 0, // 최소 너비 제한 해제
                                overflow: 'hidden' // TabPanel 자체에서도 overflow 제한
                            }}>
                                <Typography component="div" sx={{ fontSize: '20px' }}>
                                    서비스 네트워크 그룹(파일내용)
                                </Typography>
                                <TableContainer 
                                    sx={{ 
                                        //border: '1px solid rgba(224, 224, 224, 1)',
                                        overflowY: 'auto',  // 스크롤바가 생기지 않도록 설정
                                        height : '570px'
                                }}>
                                    <Table
                                        sx={{ minWidth: 750, border: '1px solid rgba(224, 224, 224, 1)'}}
                                        stickyHeader aria-label="sticky table"
                                        size={'small'}
                                    >
                                        <TableHead sx={{ borderBottom:'2px solid #dddddd' }}>
                                        <TableRow>
                                            <TableCell
                                            sx={{ p:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', width: '10%' }}
                                            >
                                            No
                                            </TableCell>
                                            <TableCell sx={{ p:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', width: '60%' }}>이름</TableCell>
                                            <TableCell sx={{ p:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', width: '30%' }}>설명</TableCell>
                                        </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayData.length > 0 ? (
                                                displayData.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.snwg_name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.desc}</TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={3} style={{ textAlign: 'left', padding:'4px 10px', borderBottom:'none' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <Divider />
                                {snwGroupExcel.length > 0 && (
                                    <div style={{height:'30px', display: 'flex', justifyContent: 'right', alignItems: 'center', flexWrap: 'nowrap', minWidth: 750}}>
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '30px',
                                                    '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                        lineHeight: '1.4375em', // 기본 lineHeight 조정
                                                        margin: '0', // 필요에 따라 margin 조정
                                                        fontSize: '13px', // 폰트 크기 조정
                                                    },
                                                    '.MuiTablePagination-input': {
                                                        height: '30px', // input 필드 높이 조정
                                                        fontSize: '13px', // 폰트 크기 조정
                                                        paddingLeft: '0px', // 왼쪽 padding 조정
                                                        marginRight: '8px', // margin-right 설정
                                                    },
                                                    '.MuiSelect-select': {
                                                        paddingLeft: '0px', // padding-left 설정,
                                                        fontSize: '13px', // 폰트 크기 조정
                                                    },
                                                    '.MuiIconButton-root': {
                                                        padding: '5px', // 아이콘 버튼의 padding 조정
                                                    }
                                                },                    
                                            }}
                                            rowsPerPageOptions={[50, 100, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={snwGroupExcel.length}
                                            rowsPerPage={rowsPerPage}
                                            page={page}
                                            onPageChange={handleChangePage}
                                            onRowsPerPageChange={handleChangeRowsPerPage}
                                            slotProps={{
                                                select: {
                                                    MenuProps: {
                                                        sx: {
                                                            '& .MuiMenuItem-root': {
                                                                fontSize: '13px',
                                                            }
                                                        }
                                                    }
                                                }
                                            }}  
                                        />
                                    </div>
                                )}
                            </TabPanel>
                            <TabPanel value={value} index={1} style={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
                                <Typography component="div" sx={{ fontSize: '20px' }}>
                                    서비스 네트워크(파일내용)
                                </Typography>
                                <TableContainer 
                                    sx={{ 
                                        //border: '1px solid rgba(224, 224, 224, 1)',
                                        overflowY: 'auto',  // 스크롤바가 생기지 않도록 설정
                                        height : '570px'
                                }}>
                                    <Table
                                        sx={{ minWidth: 750, border: '1px solid rgba(224, 224, 224, 1)'}}
                                        stickyHeader aria-label="sticky table"
                                        size={'small'}
                                    >
                                        <TableHead sx={{borderBottom:'2px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>타입</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>서비스 대역</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>iDevice FWD</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>설명</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayDataSNW.length > 0 ? (
                                                displayDataSNW.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.snw_name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.type_str}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.value}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.idf_str}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.desc}</TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={17} style={{ textAlign: 'left', padding:'4px 10px', borderBottom:'none' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <Divider />
                                {snwExcel.length > 0 && (
                                    <div style={{height:'30px', display: 'flex', justifyContent: 'right', alignItems: 'center', flexWrap: 'nowrap', minWidth: 750}}>
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '30px',
                                                    '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                        lineHeight: '1.4375em', // 기본 lineHeight 조정
                                                        margin: '0', // 필요에 따라 margin 조정
                                                        fontSize: '13px', // 폰트 크기 조정
                                                    },
                                                    '.MuiTablePagination-input': {
                                                        height: '30px', // input 필드 높이 조정
                                                        fontSize: '13px', // 폰트 크기 조정
                                                        paddingLeft: '0px', // 왼쪽 padding 조정
                                                        marginRight: '8px', // margin-right 설정
                                                    },
                                                    '.MuiSelect-select': {
                                                        paddingLeft: '0px', // padding-left 설정,
                                                        fontSize: '13px', // 폰트 크기 조정
                                                    },
                                                    '.MuiIconButton-root': {
                                                        padding: '5px', // 아이콘 버튼의 padding 조정
                                                    }
                                                },                    
                                            }}
                                            rowsPerPageOptions={[50, 100, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={snwExcel.length}
                                            rowsPerPage={rowsPerPageSNW}
                                            page={pageSNW}
                                            onPageChange={handleChangePageSNW}
                                            onRowsPerPageChange={handleChangeRowsPerPageSNW}
                                            slotProps={{
                                                select: {
                                                    MenuProps: {
                                                        sx: {
                                                            '& .MuiMenuItem-root': {
                                                                fontSize: '13px',
                                                            }
                                                        }
                                                    }
                                                }
                                            }}  
                                        />
                                    </div>
                                )}
                            </TabPanel>
                            <TabPanel value={value} index={2} style={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
                                <Typography component="div" sx={{ fontSize: '20px' }}>
                                    서비스 네트워크 매핑(파일내용)
                                </Typography>
                                <TableContainer 
                                    sx={{ 
                                        //border: '1px solid rgba(224, 224, 224, 1)',
                                        overflowY: 'auto',  // 스크롤바가 생기지 않도록 설정
                                        height : '570px'
                                }}>
                                    <Table
                                        sx={{ minWidth: 750, border: '1px solid rgba(224, 224, 224, 1)'}}
                                        stickyHeader aria-label="sticky table"
                                        size={'small'}
                                    >
                                        <TableHead sx={{borderBottom:'2px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SNW 그룹 이름</TableCell>
                                                <TableCell
                                                    sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}
                                                >
                                                    SNW 이름
                                                </TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayDataMap.length > 0 ? (
                                                displayDataMap.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.snwg_name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.snw_name}</TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={17} style={{ textAlign: 'left', padding:'4px 10px', borderBottom:'none' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <Divider />
                                {snwMapExcel.length > 0 && (
                                    <div style={{height:'30px', display: 'flex', justifyContent: 'right', alignItems: 'center', flexWrap: 'nowrap', minWidth: 750}}>
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '30px',
                                                    '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                        lineHeight: '1.4375em', // 기본 lineHeight 조정
                                                        margin: '0', // 필요에 따라 margin 조정
                                                        fontSize: '13px', // 폰트 크기 조정
                                                    },
                                                    '.MuiTablePagination-input': {
                                                        height: '30px', // input 필드 높이 조정
                                                        fontSize: '13px', // 폰트 크기 조정
                                                        paddingLeft: '0px', // 왼쪽 padding 조정
                                                        marginRight: '8px', // margin-right 설정
                                                    },
                                                    '.MuiSelect-select': {
                                                        paddingLeft: '0px', // padding-left 설정,
                                                        fontSize: '13px', // 폰트 크기 조정
                                                    },
                                                    '.MuiIconButton-root': {
                                                        padding: '5px', // 아이콘 버튼의 padding 조정
                                                    }
                                                },                    
                                            }}
                                            rowsPerPageOptions={[50, 100, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={snwMapExcel.length}
                                            rowsPerPage={rowsPerPageMap}
                                            page={pageMap}
                                            onPageChange={handleChangePageMap}
                                            onRowsPerPageChange={handleChangeRowsPerPageMap}
                                            slotProps={{
                                                select: {
                                                    MenuProps: {
                                                        sx: {
                                                            '& .MuiMenuItem-root': {
                                                                fontSize: '13px',
                                                            }
                                                        }
                                                    }
                                                }
                                            }} 
                                        />
                                    </div>
                                )}
                            </TabPanel>
                        </Box>
                    </>
                )}
                {activeStep === 1 && (
                    <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                        {/* 3번  */}
                        <Box sx={{ width:'100%',  boxSizing: 'border-box',}}>
                            <Typography component="div" sx={{ fontSize: '20px' }}>
                                SNW Groups
                            </Typography>
                            <Typography component="div">
                                <TableContainer 
                                    sx={{ 
                                        //border: '1px solid rgba(224, 224, 224, 1)',
                                        overflowY: 'auto',  // 스크롤바가 생기지 않도록 설정
                                        height : '570px'
                                }}>
                                    <Table
                                        sx={{ minWidth: 750, border: '1px solid rgba(224, 224, 224, 1)'}}
                                        stickyHeader aria-label="sticky table"
                                        size={'small'}
                                    >
                                        <TableHead sx={{borderBottom:'1px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', width: '2%' }}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', width: '8%' }}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', width: '20%' }}>설명</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap', width: '30%' }}>유효성 결과</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayData.length > 0 ? (
                                                displayData.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.snwg_name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.desc}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid ? '#00C853' :'#CE0000',
                                                                    color: '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.result}
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={3} style={{ textAlign: 'left', padding:'4px 10px', borderBottom:'none' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <Divider />
                                {displayData.length > 0 && (
                                    <div style={{height:'30px', display: 'flex', justifyContent: 'right', alignItems: 'center', flexWrap: 'nowrap', minWidth: 750}}>
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '30px',
                                                    '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                        lineHeight: '1.4375em', // 기본 lineHeight 조정
                                                        margin: '0', // 필요에 따라 margin 조정
                                                        fontSize: '13px', // 폰트 크기 조정
                                                    },
                                                    '.MuiTablePagination-input': {
                                                        height: '30px', // input 필드 높이 조정
                                                        fontSize: '13px', // 폰트 크기 조정
                                                        paddingLeft: '0px', // 왼쪽 padding 조정
                                                        marginRight: '8px', // margin-right 설정
                                                    },
                                                    '.MuiSelect-select': {
                                                        paddingLeft: '0px', // padding-left 설정,
                                                        fontSize: '13px', // 폰트 크기 조정
                                                    },
                                                    '.MuiIconButton-root': {
                                                        padding: '5px', // 아이콘 버튼의 padding 조정
                                                    }
                                                },                    
                                            }}
                                            slotProps={{
                                                select: {
                                                    MenuProps: {
                                                        sx: {
                                                            '& .MuiMenuItem-root': {
                                                                fontSize: '13px',
                                                            }
                                                        }
                                                    }
                                                }
                                            }} 
                                            rowsPerPageOptions={[50, 100, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={displayData.length}
                                            rowsPerPage={rowsPerPage}
                                            page={page}
                                            onPageChange={handleChangePage}
                                            onRowsPerPageChange={handleChangeRowsPerPage}
                                        />
                                    </div>
                                )}
                            </Typography>
                        </Box>
                    </Box>
                )}
                {activeStep === 2 && (
                    <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                        {/* 3번  */}
                        <Box sx={{ width:'100%',  boxSizing: 'border-box',}}>
                            <Typography component="div" sx={{ fontSize: '20px' }}>
                                SNW
                            </Typography>
                            <Typography component="div">
                                <TableContainer 
                                    sx={{ 
                                        //border: '1px solid rgba(224, 224, 224, 1)',
                                        overflowY: 'auto',  // 스크롤바가 생기지 않도록 설정
                                        height : '570px'
                                }}>
                                    <Table
                                        sx={{ minWidth: 750, border: '1px solid rgba(224, 224, 224, 1)'}}
                                        stickyHeader aria-label="sticky table"
                                        size={'small'}
                                    >
                                        <TableHead sx={{borderBottom:'1px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', width: '2%' }}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', width: '15%' }}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', width: '13%' }}>타입</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', width: '25%' }}>서비스 대역</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', width: '20%' }}>iDevice FWD</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', width: '10%' }}>설명</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap', width: '15%' }}>유효성 결과</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayDataSNW.length > 0 ? (
                                                displayDataSNW.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.snw_name_valid ? "inherit" :'#CE0000',
                                                                    color: row.snw_name_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.snw_name}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.type_valid ? "inherit" :'#CE0000',
                                                                    color: row.type_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.type_str}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                backgroundColor: row.value_valid ? "inherit" :'#CE0000',
                                                                color: row.value_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                padding: '1px 0px', // 내부 여백 추가
                                                                whiteSpace:'nowrap'
                                                            }}>
                                                                {row.value}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                backgroundColor: row.idf_valid ? "inherit" :'#CE0000',
                                                                color: row.idf_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                padding: '1px 0px', // 내부 여백 추가
                                                                whiteSpace:'nowrap'
                                                            }}>
                                                                {row.idf_str}
                                                            </div>
                                                            </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.desc}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid ? '#00C853' :'#CE0000',
                                                                    color: '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.result}
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={3} style={{ textAlign: 'left', padding:'4px 10px', borderBottom:'none' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <Divider />
                                {displayDataSNW.length > 0 && (
                                    <div style={{height:'30px', display: 'flex', justifyContent: 'right', alignItems: 'center', flexWrap: 'nowrap', minWidth: 750}}>
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '30px',
                                                    '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                        lineHeight: '1.4375em', // 기본 lineHeight 조정
                                                        margin: '0', // 필요에 따라 margin 조정
                                                        fontSize: '13px', // 폰트 크기 조정
                                                    },
                                                    '.MuiTablePagination-input': {
                                                        height: '30px', // input 필드 높이 조정
                                                        fontSize: '13px', // 폰트 크기 조정
                                                        paddingLeft: '0px', // 왼쪽 padding 조정
                                                        marginRight: '8px', // margin-right 설정
                                                    },
                                                    '.MuiSelect-select': {
                                                        paddingLeft: '0px', // padding-left 설정,
                                                        fontSize: '13px', // 폰트 크기 조정
                                                    },
                                                    '.MuiIconButton-root': {
                                                        padding: '5px', // 아이콘 버튼의 padding 조정
                                                    }
                                                },                    
                                            }}
                                            slotProps={{
                                                select: {
                                                    MenuProps: {
                                                        sx: {
                                                            '& .MuiMenuItem-root': {
                                                                fontSize: '13px',
                                                            }
                                                        }
                                                    }
                                                }
                                            }} 
                                            rowsPerPageOptions={[50, 100, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={displayDataSNW.length}
                                            rowsPerPage={rowsPerPageSNW}
                                            page={pageSNW}
                                            onPageChange={handleChangePageSNW}
                                            onRowsPerPageChange={handleChangeRowsPerPageSNW}
                                        />
                                    </div>
                                )}
                            </Typography>
                        </Box>
                    </Box>
                )}
                {activeStep === 3 && (
                    <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                        {/* 3번  */}
                        <Box sx={{ width:'100%',  boxSizing: 'border-box',}}>
                            <Typography component="div" sx={{ fontSize: '20px' }}>
                                SNW Map
                            </Typography>
                            <Typography component="div">
                                <TableContainer 
                                    sx={{ 
                                        //border: '1px solid rgba(224, 224, 224, 1)',
                                        overflowY: 'auto',  // 스크롤바가 생기지 않도록 설정
                                        height : '570px'
                                }}>
                                    <Table
                                        sx={{ minWidth: 750, border: '1px solid rgba(224, 224, 224, 1)'}}
                                        stickyHeader aria-label="sticky table"
                                        size={'small'}
                                    >
                                        <TableHead sx={{borderBottom:'1px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SNW 그룹 이름</TableCell>
                                                <TableCell
                                                    sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}
                                                >
                                                    SNW 이름
                                                </TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>유효성 결과</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayDataMap.length > 0 ? (
                                                displayDataMap.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.snwg_name_valid ? "inherit" :'#CE0000',
                                                                    color: row.snwg_name_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.snwg_name}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell
                                                            sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}
                                                        >
                                                            <div style={{
                                                                backgroundColor: row.snw_name_valid ? 'inherit' : '#CE0000',
                                                                color: row.snw_name_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                padding: '1px 0px', // 내부 여백 추가
                                                                whiteSpace:'nowrap'
                                                            }}>
                                                                {row.snw_name}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid ? '#00C853' :'#CE0000',
                                                                    color: '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.result}
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={3} style={{ textAlign: 'left', padding:'4px 10px', borderBottom:'none' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <Divider />
                                {displayDataSNW.length > 0 && (
                                    <div style={{height:'30px', display: 'flex', justifyContent: 'right', alignItems: 'center', flexWrap: 'nowrap', minWidth: 750}}>
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '30px',
                                                    '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                        lineHeight: '1.4375em', // 기본 lineHeight 조정
                                                        margin: '0', // 필요에 따라 margin 조정
                                                        fontSize: '13px', // 폰트 크기 조정
                                                    },
                                                    '.MuiTablePagination-input': {
                                                        height: '30px', // input 필드 높이 조정
                                                        fontSize: '13px', // 폰트 크기 조정
                                                        paddingLeft: '0px', // 왼쪽 padding 조정
                                                        marginRight: '8px', // margin-right 설정
                                                    },
                                                    '.MuiSelect-select': {
                                                        paddingLeft: '0px', // padding-left 설정,
                                                        fontSize: '13px', // 폰트 크기 조정
                                                    },
                                                    '.MuiIconButton-root': {
                                                        padding: '5px', // 아이콘 버튼의 padding 조정
                                                    }
                                                },                    
                                            }}
                                            slotProps={{
                                                select: {
                                                    MenuProps: {
                                                        sx: {
                                                            '& .MuiMenuItem-root': {
                                                                fontSize: '13px',
                                                            }
                                                        }
                                                    }
                                                }
                                            }} 
                                            rowsPerPageOptions={[50, 100, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={displayDataSNW.length}
                                            rowsPerPage={rowsPerPageSNW}
                                            page={pageSNW}
                                            onPageChange={handleChangePageSNW}
                                            onRowsPerPageChange={handleChangeRowsPerPageSNW}
                                        />
                                    </div>
                                )}
                            </Typography>
                        </Box>
                    </Box>
                )}
            </Box>


            <Box sx={{ width: '100%', marginTop: 'auto', flexShrink: 0 }}>
                <hr style={{ margin:'0px', marginLeft:'3px', border:'1.5px solid #dddddd',}}/>
                <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', pt: 2 }}>
                    {/* 초기화 버튼 항상 표시 */}
                    <Button 
                        variant="contained"
                        onClick={handleReset} 
                        sx={{ mr: 1, minWidth:'56px', padding:'4px 6px', backgroundColor:'#3F51B5', '&:hover': { backgroundColor: '#5A69BE'} }}
                    >
                        초기화
                    </Button>
                    
                    {/* 이전 버튼 */}
                    <Button
                        variant="contained"
                        disabled={activeStep === 0}
                        onClick={handleBack}
                        sx={{ mr: 1, minWidth:'56px', padding:'4px 6px', backgroundColor:'#3F51B5', '&:hover': { backgroundColor: '#5A69BE'}}}
                    >
                        이전
                    </Button>
                    
                    
                    {/* 다음 또는 완료 버튼 */}
                    <Button 
                        variant="contained"
                        onClick={handleNextStep}
                        disabled={(activeStep === 0 && !uploadComplete) || (activeStep === 1 && hasErrorSNWG) || (activeStep === 2 && hasErrorSNW) || (activeStep === 3 && hasErrorMAP)} // 첫 스텝이고 importFile이 없을 때만 비활성화
                        sx={{ minWidth: '56px', padding: '4px 6px', backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' }}}
                    >
                        {activeStep === steps.length - 1 ? '명령리스트 생성' : '다음'}
                    </Button>

                    {/* 스킵 버튼 (필요할 때만 표시) 
                    {/* {isStepOptional(activeStep) && (
                        <Button 
                            color="inherit" 
                            onClick={handleSkip} 
                            sx={{ mr: 1 }}
                        >
                            스킵
                        </Button>
                    )}
                    */}
                </Box>
            </Box>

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
                                    top: fileName ? '4px' : '0px',
                                    '& .MuiInputLabel-root': {
                                        fontSize: '14px',
                                    },
                                    '& .MuiOutlinedInput-input': {
                                        padding: '0px 14px',
                                        marginTop: fileName ? '4px' : '0px',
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
                        onClick={sendUploadFile}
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
            
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} warningError={warningError}/>
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
        </div>
    );
};

export default BulkSNWimport;