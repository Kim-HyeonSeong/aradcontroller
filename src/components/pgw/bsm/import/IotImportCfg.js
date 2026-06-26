import React, { useContext, useRef, useState } from 'react';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import GetAppIcon from '@mui/icons-material/GetApp';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import EditIcon from '@mui/icons-material/Edit';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import WarningIcon from '@mui/icons-material/Warning';
import * as Rules from '../../../../commons/InputRules';
import * as CstDef from '../../../../commons/CstDef';
import * as XLSX from 'xlsx';
import PropTypes from 'prop-types';
import * as CvtIotCmd from '../../../bulk_cmd/convert/iot/ConvertIotDeviceCmd';
import * as CvtDvcCmd from '../../../bulk_cmd/convert/device/ConvertDeviceCmd';
import { SnackbarAlertContext } from '../../../../actions/SnackbarAlert';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import { ProgressContext } from '../../../../actions/ProgressAlert';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Step, StepLabel, Stepper, styled, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tabs, TextField, Typography } from '@mui/material';
import SesstionError from '../../../cards/SesstionError';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';


const SHEET1 = '1_PGW';
const SHEET2 = '2_Child';

const steps = ['파일 업로드', 'PGW', '연동 Device'];

const stepIcons = [
    <EditIcon sx={{fontSize:15}}/>,
    <AssignmentIcon sx={{fontSize:15}}/>,
    <AssignmentTurnedInIcon sx={{fontSize:15}}/>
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



const IotImportCfg = () => {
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
    const [hasErrorPGW, setHasErrorPGW] = useState(false);
    const [hasErrorIot, setHasErrorIot] = useState(false);

    const [pgwExcel, setPgwExcel] = useState([]);
    const [iotExcel, setIotExcel] = useState([]);

    const [pgwData, setPgwData] = useState([]);
    const [iotData, setIotData] = useState([]);

    const [cmdData, setCmdData] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const [pageIot, setPageIot] = useState(0);
    const [rowsPerPageIot, setRowsPerPageIot] = useState(50);

    const [value, setValue] = useState(0);

    const { showSnackbar } = useContext(SnackbarAlertContext); 
    const { showProgress, hideProgress } = useContext(ProgressContext);

    const displayData = rowsPerPage === -1 ? pgwExcel : pgwExcel.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    const displayIotData = (rowsPerPageIot === -1 ? iotExcel : iotExcel.slice(pageIot * rowsPerPageIot, pageIot * rowsPerPageIot + rowsPerPageIot));
    const displayChkPgwData = rowsPerPage === -1 ? pgwData : pgwData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    const displayChkIotData = rowsPerPageIot === -1 ? iotData : iotData.slice(pageIot * rowsPerPageIot, pageIot * rowsPerPageIot + rowsPerPageIot);

    const acceptedFileTypes = ['.xlsx', '.xls', '.csv'];

    const handleImport = (event) => {
        setImportFile(null); // 파일 초기화
        setFileName(''); // 파일 이름 초기화
        const titlePrefix = 'IoT Device';  // id에 따라 제목 설정
        setDialogTitle(`${titlePrefix} Upload`);  // 다이얼로그 제목 설정
        setModalImport(true);  // 다이얼로그 열기
    };

    const handleExport = async () => {
        showProgress('circular', '파일 다운로드 중...');
        const timerId = setTimeout(() => {
            hideProgress();
        }, 20000); // 20초 후 자동 종료

        await exportData();
        hideProgress();
        clearTimeout(timerId); // 다운로드가 끝나면 타이머 해제
    }

    const exportData = async () => {
        let cmd = CvtIotCmd.getIotExportBsmCfgToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
    };

    const handleTemplate = async () => {
        showProgress('circular', '파일 다운로드 중...');
        const timerId = setTimeout(() => {
            hideProgress();
        }, 20000); // 20초 후 자동 종료

        await downloadTemplate();
        hideProgress();
        clearTimeout(timerId); // 다운로드가 끝나면 타이머 해제
    };

    const downloadTemplate = async () => {
        let cmd = CvtIotCmd.getIotDownloadBsmTemplateToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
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

    const isStepSkipped = (step) => {
        return skipped.has(step);
    };

    
    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };

    const handleReset = () => {
        setActiveStep(0);
        setValue(0);

        // 데이터 초기화
        setPgwData([]);
        setIotData([]);
        setPgwExcel([]);
        setIotExcel([]);
        setHasErrorPGW(false);
        setHasErrorIot(false);
        setFileName('');
        setImportFile(null);
        setUploadComplete(false);
        setInfoText('*스프레드 시트 파일을 선택해서 업로드 합니다.');
        setInfoTextColor('inherit');
        setPage(0);
        setRowsPerPage(50);
        setPageIot(0);
        setRowsPerPageIot(50);
        setWarningError(false);
        setErrorMessage('');
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        handleReset();

    };

    const handleNextStep = async () => {
        if (activeStep === 0) {
            await checkPgwData(); // policyGroup이 업데이트되면 useEffect에서 checkGroupData가 호출됩니다.
        }
        if (activeStep === 1) {
            await checkIotData();
        }
        if (activeStep === 2) {
                createCmdList();
            return; // handleNext() 실행을 중단
        }

        handleNext();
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

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setRowsPerPage(newRowsPerPage);
        setPage(0); // 페이지 리셋
    };

    const handleChangePageIot = (event, newPage) => {
        setPageIot(newPage);
    };

    const handleChangeRowsPerPageIot = (event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setRowsPerPageIot(newRowsPerPage);
        setPageIot(0); // 페이지 리셋
    };


    const readerData = async () => {
        if (!importFile) {
            console.error('파일이 없습니다.');
            return;
        }
    
        showProgress('circular', '파일 업로드 중...'); // Progress 시작
    
        const reader = new FileReader();

        reader.onload = (e) => {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });

            // 1) 시트명/순서 검증 (필요한 만큼만 검사)
            if (!workbook.SheetNames.length || workbook.SheetNames[0] !== SHEET1) {
                setErrorModal(true);
                setErrorMessage('잘못된 엑셀 파일입니다.');
                hideProgress();
                return;
            }
            // (두 번째 시트도 체크하고 싶다면)
            if (workbook.SheetNames.length > 1 && workbook.SheetNames[1] !== SHEET2) {
                setErrorModal(true);
                setErrorMessage('잘못된 엑셀 파일입니다.');
                hideProgress();
                return;
            }

            // 데이터 파싱 및 상태 저장
            let sheetData = [];
            let pgwData = [];
            let iotData = [];

            if (workbook.SheetNames.length > 0) {
                for (let idx = 0; idx < workbook.SheetNames.length; idx++) {
                    const firstSheetName = workbook.SheetNames[idx];
                    // console.log(firstSheetName);
                    const worksheet = workbook.Sheets[firstSheetName];
                    const header = getHeaderRow(worksheet);
                    const result = XLSX.utils.sheet_to_json(worksheet, { range: 2 });
                    console.log('header', header);
                    console.log('results', result);

                    sheetData.push({
                        name: firstSheetName,
                        header: header,
                        data: result,
                    });
                }
            }
            
            pgwData = updatePgwData(sheetData);
            iotData = updateIotData(sheetData);

            setPgwExcel(pgwData);
            setIotExcel(iotData);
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

    const getHeaderRow = (sheet) => {
        const headers = [];
        const range = XLSX.utils.decode_range(sheet['!ref']);
        // header 위치 지정
        range.s.c = 1;
        range.s.r = 2;
        let C;
        const R = range.s.r;
        /* start in the first row */
        for (C = range.s.c; C <= range.e.c; ++C) {
            /* walk every column in the range */
            const cell = sheet[XLSX.utils.encode_cell({ c: C, r: R })];
            /* find the cell in the first row */
            let hdr = 'UNKNOWN ' + String(C); // <-- replace with your desired default
            if (cell && cell.t) hdr = XLSX.utils.format_cell(cell);
            headers.push(hdr);
        }
        return headers;
    };

    const updatePgwData = (sheet1) => {
        let pgwData = [];

        for (let sheet of sheet1) {
            if (sheet.name === SHEET1) {
                for (let item of sheet.data) {
                    if (item.PGW_Name) {
                        let data = {
                            id: convertString(item.No),
                            pgw_name: convertString(item.PGW_Name),
                            active: convertString(item.Active),
                            check_period: convertString(item.Check_Period),
                            check_threshold: convertString(item.Check_Threshold),
                            release_period: convertString(item.Release_Period),
                        };
                        pgwData.push(data);
                    } else {
                        break;
                    }
                }
            }
        }
        return pgwData;
    }

    const updateIotData = (sheet2) => {
        let iotData = [];
        for (let sheet of sheet2) {
            if (sheet.name === SHEET2) {
                for (let item of sheet.data) {
                    if (item.Name) {
                    let data = {
                        id: convertString(item.No),
                        iot_name: convertString(item.Name),
                        mapped_dvc_nm: convertString(item.Connected_PGW),
                        os: convertString(item.OS),
                        port_1: convertString(item.Port_1),
                        port_2: convertString(item.Port_2),
                        port_3: convertString(item.Port_3),
                        port_4: convertString(item.Port_4),
                        port_5: convertString(item.Port_5),
                    };
                    iotData.push(data);
                    } else {
                        break;
                    }
                }
            }
        }
        return iotData;
    }

    const convertString = (val) => {
        let str = val ? val : '';
        return String(str);
    }

    const checkPgwData = async () => {
        let pgwData = [];

        if (pgwExcel.length === 0) {
            setHasErrorPGW(true);
            return;
        }

        for (let pgw of pgwExcel) {
            let item = {
                id: pgw.id,
                // dvc_id: dvc_id,
                dvc_name: pgw.pgw_name,
                // child_list: child_list,
                active_str: pgw.active,
                active: getStrToActive(pgw.active),
                check_period: Number(pgw.check_period),
                check_threshold: Number(pgw.check_threshold),
                release_period: Number(pgw.release_period),
            }

            pgwData.push(item);
        }

        for (let item of pgwData) {
            // check name
            let dvc_id;
            let child_list;

            let cmd = CvtDvcCmd.getDvcShowByNameToBulkCmd(item.dvc_name);
            let ret = await applyCmd(cmd);

            if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
                dvc_id = null;
                child_list = [];
            } else {
                dvc_id = ret.data.device_info.dvc_id;
                child_list = ret.data.idevice_list ? ret.data.idevice_list : [];
            }

            item.dvc_id = dvc_id;
            item.child_list = child_list;

            item.valid_name = checkValidName(item.dvc_id);
            item.valid_active = checkValidActive(item.active);
            item.valid_check_period = checkValidCheckPeriod(item.check_period);
            item.valid_check_threshold = checkValidCheckThreshold(
                item.check_threshold
            );
            item.valid_release_period = checkValidReleasePeriod(
                item.release_period
            );
            item.valid = checkValidRow(item);
            if (item.valid === true) {
                item.result = '정상';
            } else {
                if (item.valid_name === false) {
                    item.result = '에러: PGW가 존재하지 않습니다.';
                } else {
                    item.result = '에러';
                }

                setHasErrorPGW(true);
            }
        }
        console.log('pgwData', pgwData);
        setPgwData(pgwData);
    };

    const getStrToActive = (val) => {
        if (val === '활성') {
            return 1;
        } else if (val === '비활성') {
            return 2;
        } else {
            return 0;
        }
    }

    const checkValidName = (val) => {
        if (val == null) {
            return false;
        }
        return true;
    }

    const checkValidActive = (val) => {
        if (val < 1 || val > 2) {
            return false;
        }
        return true;
    }

    const checkValidCheckPeriod = (val) => {
        if (val < 1 || val > 60) {
            return false;
        }
        return true;
    }

    const checkValidCheckThreshold = (val) => {
        if (val < 1 || val > 10) {
            return false;
        }
        return true;
    }

    const checkValidReleasePeriod = (val) => {
        if (val < 5 || val > 1440) {
            return false;
        }
        return true;
    }

    const checkValidRow = (item) => {
        if (
            item.valid_name !== true ||
            item.valid_active !== true ||
            item.valid_check_period !== true ||
            item.valid_check_threshold !== true ||
            item.valid_release_period !== true
        ) {
            return false;
        }
        return true;
    }

    const checkIotData = async () => {
        let iotData = [];

        if (iotExcel.length === 0) {
            setHasErrorIot(true);
            return;
        }

        for (let iot of iotExcel) {
            let item = {
                id: iot.id,
                iot_name: iot.iot_name,
                mapped_dvc_nm: iot.mapped_dvc_nm,
                os_str: iot.os,
                os: getStrToOs(iot.os),
                port_1: getStrToPort(iot.port_1),
                port_2: getStrToPort(iot.port_2),
                port_3: getStrToPort(iot.port_3),
                port_4: getStrToPort(iot.port_4),
                port_5: getStrToPort(iot.port_5),
            };

            // check pgw
            let dvc = lookupDvc(item.mapped_dvc_nm);
            item.valid_mapped_dvc_nm = checkValidMappedDvcNm(dvc);
            // check iot
            let exist_iot = lookupIot(dvc, item.iot_name);
            item.valid_iot_name = checkValidIotName(exist_iot);
            if (item.valid_iot_name === true) {
                item.iot_ip_str = exist_iot.ip;
                item.iot_prefix = Number(exist_iot.netmask);
            }
            item.valid_os = checkValidOS(item.os);
            let ret = checkValidPort(
                item.port_1,
                item.port_2,
                item.port_3,
                item.port_4,
                item.port_5
            );
            item.valid_port_1 = ret.valid_port1;
            item.valid_port_2 = ret.valid_port2;
            item.valid_port_3 = ret.valid_port3;
            item.valid_port_4 = ret.valid_port4;
            item.valid_port_5 = ret.valid_port5;

            item.valid = checkIotValidRow(item);
            item.result = item.valid === true ? '정상' : '에러';

            iotData.push(item);
        }
        console.log('iotData', iotData);
        setIotData(iotData);
    }

    const getStrToOs = (val) => {
        if (val === 'ANDROID') {
            return 1;
        } else if (val === 'LINUX') {
            return 2;
        } else if (val === 'WINDOWS') {
            return 3;
        } else if (val === 'NONE') {
            return 0;
        } else {
            return -1;
        }
    }

    const getStrToPort = (val) => {
        if (val === '') {
            return Number(0);
        } else {
            return Number(val);
        }
    }

    const lookupDvc = (name) => {
      for (let dvc of pgwData) {
        if (dvc.dvc_name === name) {
          return dvc;
        }
      }
      return null;
    }

    const checkValidMappedDvcNm = (dvc) => {
        if (dvc === null) {
            return false;
        } else {
            return true;
        }
    }

    const lookupIot = (dvc, name) => {
        if (dvc === null) {
            return null;
        }

        for (let iot of dvc.child_list) {
            if (iot.name === name) {
                return iot;
            }
        }

        return null;
    }

    const checkValidIotName = (iot) => {
        if (iot === null) {
            return false;
        } else {
            return true;
        }
    }
    
    const checkValidOS = (val) => {
        if (val < 0 || val > 3) {
            return false;
        }
        return true;
    }

    const checkValidPort = (port1, port2, port3, port4, port5) => {
        let valid_port1 = true;
        let valid_port2 = true;
        let valid_port3 = true;
        let valid_port4 = true;
        let valid_port5 = true;

        if (port1 === 0 && port2 > 0) {
            valid_port1 = false;
        } else {
            if (port1 < 0 || port1 > 65535) {
            valid_port1 = false;
            }
        }

        if (port2 === 0 && port3 > 0) {
            valid_port2 = false;
        } else {
            if (port2 < 0 || port2 > 65535) {
            valid_port2 = false;
            }
        }

        if (port3 === 0 && port4 > 0) {
            valid_port3 = false;
        } else {
            if (port3 < 0 || port3 > 65535) {
            valid_port3 = false;
            }
        }

        if (port4 === 0 && port5 > 0) {
            valid_port4 = false;
        } else {
            if (port4 < 0 || port4 > 65535) {
            valid_port4 = false;
            }
        }

        if (port4 < 0 || port4 > 65535) {
            valid_port4 = false;
        }

        return {
            valid_port1,
            valid_port2,
            valid_port3,
            valid_port4,
            valid_port5,
        };
    }

    const checkIotValidRow = (data) => {
        if (
            data.valid_mapped_dvc_nm !== true ||
            data.valid_iot_name !== true ||
            data.valid_os !== true ||
            data.valid_port_1 !== true ||
            data.valid_port_2 !== true ||
            data.valid_port_3 !== true ||
            data.valid_port_4 !== true ||
            data.valid_port_5 !== true
        ) {
            setHasErrorIot(true);
            return false;
        }
        return true;
    }

    const createCmdList = () => {
        let alldata = [];

        mergeInfo(alldata);
        createCmdListIotValicChkCfg(alldata);

        setModalBulkCmd(true);
    }

    const mergeInfo = (data) => {
        for (let dvc of pgwData) {
            let item = {
                id: dvc.dvc_id,
                nm: dvc.dvc_name,
                active: dvc.active,
                check_period: dvc.check_period,
                check_threshold: dvc.check_threshold,
                release_period: dvc.release_period,
                iot_list: [],
            };
            for (let iot of iotData) {
                if (iot.mapped_dvc_nm !== item.nm) {
                    continue;
                }
                let item2 = {
                    ip_str: iot.iot_ip_str,
                    nm: iot.iot_name,
                    os: iot.os,
                    port_list: [],
                };
                if (iot.port_1 > 0) {
                    item2.port_list.push(iot.port_1);
                }
                if (iot.port_2 > 0) {
                    item2.port_list.push(iot.port_2);
                }
                if (iot.port_3 > 0) {
                    item2.port_list.push(iot.port_3);
                }
                if (iot.port_4 > 0) {
                    item2.port_list.push(iot.port_4);
                }
                if (iot.port_5 > 0) {
                    item2.port_list.push(iot.port_5);
                }
                item.iot_list.push(item2);
            }
            data.push(item);
        }
    }

    const createCmdListIotValicChkCfg = (data) => {
        let cmdList = [];
        for (let dvc of data) {
            let sendData = buildSendData(dvc);
            let cmd = CvtIotCmd.getIotModifyBsmCfgToBulkCmd(dvc.nm, sendData);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
    }

    const buildSendData = (dvc) => {
        let data = {};

        // make data
        data = {
            device_id: dvc.id,
            use_block_steal_mac: dvc.active,
            check_period: dvc.check_period,
            check_threshold: dvc.check_threshold,
            release_period: dvc.release_period,
            idevice_config_list: [],
        };
        for (let iot of dvc.iot_list) {
            let item = {
                ip_string: iot.ip_str,
                ip: Rules.ipToUint(iot.ip_str),
                os: iot.os,
                port_list: [],
            };
            for (let port of iot.port_list) {
                item.port_list.push(port);
            }
            item.port_list.sort(function (a, b) {
                return a - b;
            });
            data.idevice_config_list.push(item);
        }
        return data;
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
            <Box sx={{ width:'100%', padding:'20px', paddingBottom:'0px', boxSizing: 'border-box', flex: 1, overflow: 'auto', height: '100%' }}>
                {activeStep === 0 && (
                    <>
                        <div style={{fontSize:'14px', fontWeight:'bold', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                <div style={{width:'100px', fontWeight:600, padding:'4px 8px'}}></div>
                                <div style={{fontSize:'13px', fontWeight:400, whiteSpace:'nowrap', padding:'4px 8px'}}>파일을 업로드해서 설정</div>
                            </div>
                            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', width:'auto'}}>
                                <div style={{fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    <Button
                                        id='ExportIot'
                                        variant="contained"
                                        onClick={handleExport}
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
                                        Export
                                    </Button>
                                </div>
                                <div style={{fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    <Button 
                                        id='ImportIot'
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
                                <div style={{fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    <Button
                                        id='TemplateIot'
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
                                <Tab label="PGW" {...a11yProps(0)} sx={{padding: '12px 8px', fontWeight:'bold'}}/>
                                <Tab label="연동 DEVICE" {...a11yProps(1)} sx={{padding: '12px 8px', fontWeight:'bold'}}/>
                            </Tabs>
                            <TabPanel value={value} index={0} style={{ 
                                width: 'calc(100% - 110px)', // Tabs 너비만큼 빼기
                                minWidth: 0, // 최소 너비 제한 해제
                                overflow: 'hidden', // TabPanel 자체에서도 overflow 제한
                                height: '55vh'
                            }}>
                                <Typography component="div" sx={{ fontSize: '20px' }}>
                                    PGW(파일내용)
                                </Typography>
                                <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'auto'}}>
                                    <Table sx={{ width:'100%', tableLayout:'fixed' }}>
                                        <TableHead sx={{ borderBottom:'2px solid #dddddd' }}>
                                            <TableRow>
                                                <TableCell
                                                    sx={{ p:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', width: '5%' }}
                                                >
                                                    No
                                                </TableCell>
                                                <TableCell sx={{ p:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', width: '20%' }}>이름</TableCell>
                                                <TableCell sx={{ p:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', width: '10%' }}>활성</TableCell>
                                                <TableCell sx={{ p:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', width: '20%' }}>점검 주기(초)</TableCell>
                                                <TableCell sx={{ p:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', width: '20%' }}>임계치(횟수)</TableCell>
                                                <TableCell sx={{ p:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', width: '25%' }}>자동 해제 시간(분)</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayData.length > 0 ? (
                                                displayData.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.pgw_name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.active}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.check_period}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.check_threshold}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.release_period}</TableCell>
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
                                {pgwExcel.length > 0 && (
                                    <TablePagination
                                        rowsPerPageOptions={[50, 100, { label: 'All', value: -1 }]}
                                        component="div"
                                        count={pgwExcel.length}
                                        rowsPerPage={rowsPerPage}
                                        page={page}
                                        onPageChange={handleChangePage}
                                        onRowsPerPageChange={handleChangeRowsPerPage}
                                    />
                                )}
                            </TabPanel>
                            <TabPanel value={value} index={1} style={{ 
                                width: 'calc(100% - 110px)', // Tabs 너비만큼 빼기
                                minWidth: 0, // 최소 너비 제한 해제
                                overflow: 'hidden', // TabPanel 자체에서도 overflow 제한
                                height: '55vh'
                            }}>
                                <Typography component="div" sx={{ fontSize: '20px' }}>
                                    연동 Device(파일내용)
                                </Typography>
                                <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'auto'}}>
                                    <Table sx={{ width: '100%' }}>
                                        <TableHead sx={{borderBottom:'2px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Connected PGW</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>OS</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>PORT 1</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>PORT 2</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>PORT 3</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>PORT 4</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>PORT 5</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayIotData.length > 0 ? (
                                                displayIotData.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.iot_name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.mapped_dvc_nm}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.os}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.port_1}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.port_2}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.port_3}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.port_4}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.port_5}</TableCell>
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
                                {iotExcel.length > 0 && (
                                    <TablePagination
                                        rowsPerPageOptions={[50, 100, { label: 'All', value: -1 }]}
                                        component="div"
                                        count={iotExcel.length}
                                        rowsPerPage={rowsPerPageIot}
                                        page={pageIot}
                                        onPageChange={handleChangePageIot}
                                        onRowsPerPageChange={handleChangeRowsPerPageIot}
                                    />
                                )}
                            </TabPanel>
                        </Box>
                    </>
                )}
                {activeStep === 1 && (
                    <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                        <Box sx={{ width:'100%',  boxSizing: 'border-box', height:'550px' , overflow:'auto', }}>
                            <Typography component="div" sx={{ fontSize: '20px' }}>
                                PGW(파일내용)
                            </Typography>
                            <Typography component="div">
                                <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'auto'}}>
                                    <Table>
                                        <TableHead sx={{borderBottom:'1px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>활성</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>점검 주기(초)</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>임계치(횟수)</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>자동 해제 시간(분)</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>유효성 결과</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayChkPgwData.length > 0 ? (
                                                displayChkPgwData.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap', width:'2%'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid_name ? "inherit" :'#CE0000',
                                                                    color: row.valid_name ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.dvc_name}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid_active ? "inherit" :'#CE0000',
                                                                    color: row.valid_active ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.active_str}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid_check_period ? "inherit" :'#CE0000',
                                                                    color: row.valid_check_period ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.check_period}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid_check_threshold ? "inherit" :'#CE0000',
                                                                    color: row.valid_check_threshold ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.check_threshold}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid_release_period ? "inherit" :'#CE0000',
                                                                    color: row.valid_release_period ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.release_period}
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
                                                    <TableCell colSpan={7} style={{ textAlign: 'left', padding:'4px 10px', borderBottom:'none' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                {pgwData.length > 0 && (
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
                                        rowsPerPageOptions={[50, 100, {label: 'All', value: -1}]}
                                        component="div"
                                        count={pgwData.length}
                                        rowsPerPage={rowsPerPage}
                                        page={page}
                                        onPageChange={handleChangePage}
                                        onRowsPerPageChange={handleChangeRowsPerPage}
                                    />
                                )}
                            </Typography>
                        </Box>
                    </Box>
                )}
                {activeStep === 2 && (
                    <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                        <Box sx={{ width:'100%',  boxSizing: 'border-box', height:'550px' , overflow:'auto', }}>
                            <Typography component="div" sx={{ fontSize: '20px' }}>
                                연동 Device(파일내용)
                            </Typography>
                            <Typography component="div">
                                <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'auto'}}>
                                    <Table>
                                        <TableHead sx={{borderBottom:'1px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Connected PGW</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>OS</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>PORT 1</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>PORT 2</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>PORT 3</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>PORT 4</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>PORT 5</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>유효성 결과</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayChkIotData.length > 0 ? (
                                                displayChkIotData.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap', width:'2%'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid_iot_name ? "inherit" :'#CE0000',
                                                                    color: row.valid_iot_name ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.iot_name}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid_mapped_dvc_nm ? "inherit" :'#CE0000',
                                                                    color: row.valid_mapped_dvc_nm ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.mapped_dvc_nm}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid_os ? "inherit" :'#CE0000',
                                                                    color: row.valid_os ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.os_str}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid_port_1 ? "inherit" :'#CE0000',
                                                                    color: row.valid_port_1 ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.port_1}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid_port_2 ? "inherit" :'#CE0000',
                                                                    color: row.valid_port_2 ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.port_2}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid_port_3 ? "inherit" :'#CE0000',
                                                                    color: row.valid_port_3 ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.port_3}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid_port_4 ? "inherit" :'#CE0000',
                                                                    color: row.valid_port_4 ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.port_4}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.valid_port_5 ? "inherit" :'#CE0000',
                                                                    color: row.valid_port_5 ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.port_5}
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
                                                    <TableCell colSpan={10} style={{ textAlign: 'left', padding:'4px 10px', borderBottom:'none' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                {iotData.length > 0 && (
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
                                        rowsPerPageOptions={[50, 100, {label: 'All', value: -1}]}
                                        component="div"
                                        count={iotData.length}
                                        rowsPerPage={rowsPerPage}
                                        page={page}
                                        onPageChange={handleChangePage}
                                        onRowsPerPageChange={handleChangeRowsPerPage}
                                    />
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
                        disabled={(activeStep === 0 && !uploadComplete) || (activeStep === 1 && hasErrorPGW) || (activeStep === 2 && hasErrorIot)} // 첫 스텝이고 importFile이 없을 때만 비활성화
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
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '20px',
                    padding: '10px !important',
                    paddingTop: '10px !important',
                    '& > :not(:first-of-type)': {
                        marginLeft: 0,
                    },
                }}>
                    <Button
                        onClick={readerData}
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

export default IotImportCfg;