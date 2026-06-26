import React, { useContext, useEffect, useRef, useState } from 'react';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import GetAppIcon from '@mui/icons-material/GetApp';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import EditIcon from '@mui/icons-material/Edit';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import WarningIcon from '@mui/icons-material/Warning';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import PropTypes from 'prop-types';
import { SnackbarAlertContext } from '../../../actions/SnackbarAlert';
import { api } from '../../../api/Axios';
import { ProgressContext } from '../../../actions/ProgressAlert';
import * as XLSX from 'xlsx';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Step, StepLabel, Stepper, styled, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tabs, TextField, Typography } from '@mui/material';
import MultiImportError from './MultiImportError';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem } from '@mui/x-tree-view/TreeItem';
import { getProtoToStr, getChainToStr, getActionToStr, getPortRangeToStr, getIpStrPrefixToStr } from '../../../commons/ConvertValStr'
import * as CstDef from '../../../commons/CstDef';
import { checkRuleIpPrefix, checkRuleProtocolPort } from '../../../commons/InputRules';
import BackupPolicyCmd from './BackupPolicyCmd';

const API_POL_URL = '/api/v1/policy';
const API_GRP_URL = '/api/v1/policy_group';

const steps = ['파일 업로드', 'Policy Group', 'Policy'];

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

const BackupPolicySetup = () => {
    const boxRef = useRef(null);
    const inputRef = useRef(null);
    const [fileName, setFileName] = useState('');
    const [modalImport, setModalImport] = useState(false);
    const [modalMultiVNErr, setModalMultiVNErr] = useState(false);
    const [modalPolicyCmd, setModalPolicyCmd] = useState(false);
    const [dialogTitle, setDialogTitle] = useState('');     // Dialog 제목 관리
    const [importFile, setImportFile] = useState(null);
    const [uploadComplete, setUploadComplete] = useState(false); 
    const [errorMsg, setErrorMsg] = useState('');

    const [infoText, setInfoText] = useState('*스프레드 시트 파일을 선택해서 업로드 합니다.');
    const [infoTextColor, setInfoTextColor] = useState('inherit'); // 기본 색상
    const [activeStep, setActiveStep] = useState(0);
    const [skipped, setSkipped] = useState(new Set());

    const [value, setValue] = useState(0);
    const [policyGroup, setPolicyGroup] = useState([]);
    const [policy, setPolicy] = useState([]);
    const [maxID, setMaxID] = useState(0);
    const [expandedIds, setExpandedIds] = useState(['0']);
    const [hasErrorPOLG, setHasErrorPOLG] = useState(false); // 에러 상태 여부를 추적
    const [hasErrorPOLICY, setHasErrorPOLICY] = useState(false); // 에러 상태 여부를 추적


    const [poliGrpExcel, setPoliGrpExcel] = useState([]);
    const [poliExcel, setPoliExcel] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const [pagePolicy, setPagePolicy] = useState(0);
    const [rowsPerPagePolicy, setRowsPerPagePolicy] = useState(50);

    const { showSnackbar } = useContext(SnackbarAlertContext); 
    const { showProgress, hideProgress } = useContext(ProgressContext);
    
    const acceptedFileTypes = ['.xlsx', '.xls', '.csv'];

    const displayData = rowsPerPage === -1 ? poliGrpExcel : poliGrpExcel.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    const displayDataPolicy = (rowsPerPagePolicy === -1 ? poliExcel : poliExcel.slice(pagePolicy * rowsPerPagePolicy, pagePolicy * rowsPerPagePolicy + rowsPerPagePolicy));

    const handleImport = (event) => {
        setImportFile(null); // 파일 초기화
        setFileName(''); // 파일 이름 초기화
        const buttonId = event.currentTarget.id; // 버튼의 id 확인
        const titlePrefix = buttonId === 'Import_policy' ? 'Policy' : 'VN';  // id에 따라 제목 설정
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
    
            workbook.SheetNames.forEach((sheetName, sheetIndex) => {
                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
                if (jsonData.length > 0) {
                    const headers = jsonData[2].slice(1).map(header =>
                        header === null || header === undefined || header === '' ? '' : header
                    );
    
                    if (sheetIndex === 0) {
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
                                No: row[0],
                                Group_Name: row[1],
                                Upper_Group_Name: row[2],
                                State: "",  // 초기값으로 설정
                                Msg: "",    // 초기값으로 설정
                            });
                        }
    
                        setPoliGrpExcel(filteredData); // 상태 업데이트
                        console.log('데이터 (시트 1번):', filteredData);
                    } else if (sheetIndex === 1) {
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
                                id: row[0],
                                name: row[1],
                                chain_str: row[2],
                                src_ip_str: row[3] === "MANUAL" ? row[4] : row[3], // "MANUAL"이면 row[4] 사용
                                src_ip: row[4],
                                src_port_str: row[5] === "MANUAL" ? String(row[6]) : row[5], // "MANUAL"이면 row[6] 사용
                                src_port: String(row[6]),
                                dst_ip_str: row[7] === "MANUAL" ? row[8] : row[7], // "MANUAL"이면 row[8] 사용
                                dst_ip: row[8],
                                dst_port_str: row[9] === "MANUAL" ? String(row[10]) : row[9], // "MANUAL"이면 row[10] 사용
                                dst_port: String(row[10]),
                                protocol_str: row[11],
                                action_str: row[12],
                                polg_name1: row[13],
                                polg_name2: row[14],
                                polg_name3: row[15],
                                polg_name4: row[16],
                            });
                        }
    
                        setPoliExcel(filteredData); // 상태 업데이트
                        console.log('데이터 (시트 2번):', filteredData);
                    }
                } else {
                    console.log('시트에 데이터가 없습니다.');
                }
            });
        };
    
        reader.onerror = (error) => {
            console.error('파일을 읽는 중 에러가 발생했습니다:', error);
        };
    
        reader.readAsArrayBuffer(importFile);
    
        hideProgress(); // 로딩 종료
        setUploadComplete(true); // 업로드 완료
        setModalImport(false); // 다이얼로그 닫기
    };
    
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setRowsPerPage(newRowsPerPage);
        setPage(0); // 페이지 리셋
    };

    const handleChangepagePolicy = (event, newPage) => {
        setPagePolicy(newPage);
    };

    const handleChangerowsPerPagePolicy = (event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setRowsPerPagePolicy(newRowsPerPage);
        setPagePolicy(0); // 페이지 리셋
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
    
    const handleSkip = () => {
        if (!isStepOptional(activeStep)) {
          // You probably want to guard against something like this,
          // it should never occur unless someone's actively trying to break something.
          throw new Error("You can't skip a step that isn't optional.");
        }
    
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
        setSkipped((prevSkipped) => {
          const newSkipped = new Set(prevSkipped.values());
          newSkipped.add(activeStep);
          return newSkipped;
        });
    };
    
    const handleReset = () => {
        setActiveStep(0);
        setValue(0);

        // 데이터 초기화
        setPoliGrpExcel([]);
        setPoliExcel([]);
        setHasErrorPOLG(false);
        setMaxID(0);
        setPolicyGroup([]);
        setExpandedIds(['0']);
        setFileName('');
        setImportFile(null);
        setUploadComplete(false);
        setInfoText('*스프레드 시트 파일을 선택해서 업로드 합니다.');
        setInfoTextColor('inherit');
        setPage(0);
        setRowsPerPage(50);
        setPagePolicy(0);
        setRowsPerPagePolicy(50);
    };

    const handleTemplate = async () => {
        let addr = API_POL_URL;
        return api
            .get(`${addr}/excel_template`, {
                withCredentials: true,
                headers: { 'Content-Type': 'application/json' },
                responseType: 'blob',
            })
            .then((response) => {
                if (response.data) {
                    console.log(response.data);
                    
                    // 다운로드 바이너리 데이터를 blob으로 변환
                    const blob = new Blob([response.data]);
                    const fileObjectUrl = window.URL.createObjectURL(blob);
                    
                    // 다운로드 링크 생성
                    const link = document.createElement('a');
                    link.href = fileObjectUrl;
                    link.style.display = 'none';
    
                    // 안전한 파일 이름 추출
                    const extractDownloadFilename = (response) => {
                        const disposition = response.headers['content-disposition'];
                        if (!disposition) {
                           // console.warn('Content-Disposition header is missing.');
                            return 'Multi-Policy-Setting-template.xlsx';
                        }
    
                        const matches = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
                        if (!matches || matches.length < 2) {
                            //console.warn('Filename extraction failed.');
                            return 'Multi-Policy-Setting-template.xlsx';
                        }
    
                        return decodeURI(matches[1].replace(/['"]/g, ''));
                    };
    
                    link.download = extractDownloadFilename(response);
    
                    // 링크 추가 및 다운로드 실행
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
    
                    // 객체 URL 해제
                    window.URL.revokeObjectURL(fileObjectUrl);
                } else {
                    throw new Error('failed to obtain data');
                }
            })
            .catch((error) => {
                console.error('Error:', error);
                showSnackbar('템플릿 다운로드 실패', 'error');
                return { errors: error };
            });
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

    const getAllPolicyGroup = async () => {
        try {
            const response = await api.get(API_GRP_URL + '/');
            console.log(response.data);

            const recvData = response.data.message;

            // API에서 불러온 데이터를 설정
            setPolicyGroup(recvData);
            setMaxID(response.data.max_idx);

            checkGroupData(recvData)

            const ids = ['0'];
            const addExpandedIds = (node) => {
                if (node.children && node.children.length > 0) {
                    ids.push(node.id.toString());
                    node.children.forEach(child => addExpandedIds(child));
                }
            };
            response.data.message.forEach(row => addExpandedIds(row));
            setExpandedIds(ids); // 초기 expandedIds 설정
    
        } catch (err) {
            console.log(err);
        }
    };

    const getAllPolicy = async () => {
        try {
            const response = await api.get(API_POL_URL + '/');
            console.log(response.data);

            const updatedData = updateShowData(response.data.message);

            // API에서 불러온 데이터를 설정
            setPolicy(updatedData);
            checkPolicyData(updatedData);
        } catch (err) {
            console.log(err);
        }
    }

    const updateShowData = (recvData) => {
        let dummyData = [];
        for (let row of recvData) {
            let temp = { ...row };
            temp.chain_str = getChainToStr(row.chain);
            temp.src_ip_prefix_str = getIpStrPrefixToStr(row.src_ip, row.src_prfx_len);
            temp.src_ip_type = temp.src_ip_prefix_str === 'ANY' ? '1' : '2';
            temp.src_port_str = getPortRangeToStr(row.src_port, row.src_port_end);
            temp.src_port_type = temp.src_port_str === 'ANY' ? '1' : '2';
            temp.dest_ip_prefix_str = getIpStrPrefixToStr(row.dest_ip, row.dest_prfx_len);
            temp.dest_ip_type = temp.dest_ip_prefix_str === 'ANY' ? '1' : '2';
            temp.dest_port_str = getPortRangeToStr(row.dest_port, row.dest_port_end);
            temp.dest_port_type = temp.dest_port_str === 'ANY' ? '1' : '2';
            temp.protocol_type_str = getProtoToStr(row.protocol_type);
            temp.target_str = getActionToStr(row.target);
            temp.enable = row.enable != null ? row.enable : 1;
            dummyData.push(temp);
        }

        console.log('update Policy:', dummyData);
        return dummyData;
    };

    const handleExpandedItemsChange = (event, itemIds) => {
        setExpandedIds(itemIds);
    };

    const createTreeItems = (nodes, depth = 1) => {
        return nodes.map(node => {
            const currentDepth = node.parent_id === 0 ? 2 : depth + 1;

            return (
                <TreeItem
                    key={node.id}
                    itemId={node.id.toString()}
                    label={
                        <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            fontSize: '13px',
                            color: node.isNew ? '#30346F' : 'inherit', // 새 노드는 색상 변경
                            fontWeight: node.isNew ? 'bold' : 'normal' // 새 노드는 bold
                        }}>
                            {node.enable === 1 ? (
                                node.label
                            ) : (
                                <div style={{ display: 'flex', alignItems: 'center', color: node.isNew ? '#30346F' : '#959595' }}>
                                    <LinkOffIcon sx={{ color: '#959595', marginRight: '4px' }} /> {/* 아이콘 색상 및 간격 설정 */}
                                    <span style={{ color: node.isNew ? '#30346F' : '#959595' }}>{node.label}</span> {/* 텍스트 색상 설정 */}
                                </div>
                            )}
                        </div>
                    }
                    depth={currentDepth}
                >
                    {node.children && node.children.length > 0 
                    ? createTreeItems(node.children, currentDepth)
                    : null}
                </TreeItem>
            );
        });
    };

    // 트리 전체의 고유 ID를 수집하는 함수
    const collectAllIds = (nodes) => {
        const ids = new Set();
        const traverse = (nodeList) => {
            nodeList.forEach(node => {
                ids.add(node.id);
                if (node.children && node.children.length > 0) {
                    traverse(node.children);
                }
            });
        };
        traverse(nodes);
        return ids;
    };

    const checkGroupData = (data) => {
        console.log('policyGroup:', data);
        console.log('poliGrpExcel:', poliGrpExcel);
    
        let dummyData = [];
        let errorState = false;
    
        // 🔹 1. policyGroup을 Map으로 변환하여 빠른 검색 가능하게 설정
        const policyGroupMap = new Map();
        const disabledGroups = new Set(); // enable === 2인 그룹을 저장
    
        data.forEach(group => {
            policyGroupMap.set(group.label, group);
            if (group.enable === 2) {
                disabledGroups.add(group.label); // 비활성화된 그룹 추가
            }
        });
    
        // 🔹 2. poliGrpExcel 내부에서 Group_Name을 Key로 한 Map 생성 (빠른 탐색용)
        const poliGrpExcelMap = new Map();
        poliGrpExcel.forEach(row => {
            poliGrpExcelMap.set(row.Group_Name, row);
        });
    
        // 🔹 3. 중복 체크를 위한 Set (Group_Name + Upper_Group_Name 기준)
        const processedGroups = new Set();
    
        // 🔹 4. 상위 그룹이 존재하는지 확인하는 함수
        const isValidParent = (upperGroupName) => {
            if (upperGroupName === '전체') return true;
            if (policyGroupMap.has(upperGroupName)) return true;
            if (poliGrpExcelMap.has(upperGroupName)) return true;
            return false;
        };
    
        // 🔹 5. 에러 그룹 저장용 Set
        const errorGroups = new Set();
    
        // 🔹 6. poliGrpExcel 순회하면서 데이터 유효성 검사
        for (let row of poliGrpExcel) {
            let newState = '정상';
            let newMsg = '';
            let enable = 1; // 기본값
    
            console.log('row:', row);
    
            const uniqueKey = `${row.Group_Name}|${row.Upper_Group_Name}`;
    
            if (processedGroups.has(uniqueKey)) {
                // ✅ 동일한 그룹이 이미 처리된 경우, "정책 그룹이 존재 합니다.(skip)" 처리
                newState = '정상';
                newMsg = '정책 그룹이 존재 합니다.(skip)';
            } else if (policyGroupMap.has(row.Group_Name) && row.Upper_Group_Name === '전체') {
                // ✅ policyGroup에 이미 존재하는 그룹이며 최상위('전체')일 경우
                newState = '정상';
                newMsg = '정책 그룹이 존재 합니다.(skip)';
                processedGroups.add(uniqueKey);
            } else if (!isValidParent(row.Upper_Group_Name)) {
                // ❌ 상위 그룹이 존재하지 않는 경우 → 에러 처리
                newState = '에러';
                newMsg = '상위 정책 그룹이 존재하지 않습니다.';
                errorState = true;
                errorGroups.add(row.Group_Name);
            } else {
                // ✅ 정상적인 신규 그룹 추가
                processedGroups.add(uniqueKey);
                
                // 🔹 7. 부모 그룹이 enable === 2라면, 하위 그룹도 비활성화
                if (disabledGroups.has(row.Upper_Group_Name)) {
                    newState = '정상';
                    newMsg = '비활성';
                    enable = 2;
                    disabledGroups.add(row.Group_Name); // 자식 그룹도 비활성화 그룹으로 추가
                }
            }
    
            dummyData.push({
                ...row,
                State: newState,
                Msg: newMsg,
                Enable: enable
            });
        }
    
        // 🔹 8. 에러 그룹의 하위 그룹도 에러 처리
        dummyData = dummyData.map(row => {
            if (errorGroups.has(row.Upper_Group_Name)) {
                return {
                    ...row,
                    State: '에러',
                    Msg: '상하위 정책 그룹이 맞지 않습니다.'
                };
            }
            return row;
        });
    
        // 최종 에러 상태 설정
        setHasErrorPOLG(errorState);
        setPoliGrpExcel(dummyData);
        addDisplayDataToTree(dummyData);
    };
    
    const addDisplayDataToTree = (displayData) => {
        // 현재 displayData를 콘솔에 출력
        console.log('displayData:', displayData);

        setPolicyGroup((prevPolicyGroup) => {
            const updatedTree = [...prevPolicyGroup];
            const usedIds = collectAllIds(updatedTree); // 모든 기존 ID를 수집
            let currentMaxID = Math.max(maxID, ...Array.from(usedIds));
    
            setExpandedIds((prevExpandedIds) => {
                const newExpandedIds = [...prevExpandedIds];
    
                displayData.forEach((item) => {
                    // 중복 검사로 "에러" 또는 "skip" 상태인 항목은 추가하지 않음
                    if (item.State === "에러" || item.Msg.includes("skip")) return;
    
                    // 새로운 ID를 생성하고 중복되지 않는지 확인
                    let newId;
                    do {
                        newId = ++currentMaxID;
                    } while (usedIds.has(newId));
                    usedIds.add(newId); // 새로운 ID를 usedIds에 추가
    
                    // 상위 그룹을 찾고 새로운 노드를 생성
                    const parent = findNodeByLabel(updatedTree, item.Upper_Group_Name);
                    const newNode = {
                        id: newId,
                        label: item.Group_Name,
                        enable: item.Upper_Group_Name === "전체" ? 1 : (parent && parent.enable === 1 ? 1 : 0),
                        isNew: true,
                        children: [],
                        parent_id: parent ? parent.id : 0,
                        prefix_label: parent ? parent.label : ""
                    };
    
                    // 부모가 존재하고 중복 항목이 아닌 경우에만 트리에 추가
                    if (parent) {
                        if (!parent.children) parent.children = [];
                        parent.children.push(newNode);
                        newExpandedIds.push(parent.id.toString());
                    } else if (!updatedTree.some((node) => node.label === newNode.label && node.prefix_label === newNode.prefix_label)) {
                        updatedTree.push(newNode);
                    }
    
                    // 자식 노드가 존재하면 확장 상태 추가
                    if (newNode.children && newNode.children.length > 0) {
                        newExpandedIds.push(newNode.id.toString());
                    }
                });
    
                setMaxID(currentMaxID); // 현재 최대 ID를 설정
                return newExpandedIds;
            });
    
            return updatedTree;
        });
    };

    // 상위 노드를 찾는 재귀 함수
    const findNodeByLabel = (nodes, label) => {
        for (let node of nodes) {
            if (node.label === label) return node;
            if (node.children) {
                const found = findNodeByLabel(node.children, label);
                if (found) return found;
            }
        }
        return null;
    };

    const checkIp = (ip) => {
        let val = checkRuleIpPrefix(ip);
        
        if (val.ret !== true) {
            return String(val.str); // IP 검증 실패 시 에러 메시지 반환
        }
    
        const arr = ip.split('/');
        const prefix = Number(arr[1]);
        
        if (prefix !== 32) {
            const arrIp = arr[0].split('.');
            if (arrIp[0] === '0') {
                return 'IP 형식이 맞지 않습니다.'; // 에러 메시지 반환
            }
        } else {
            const arrIp = arr[0].split('.');
            if (arrIp[0] === '0') {
                return 'IP 형식이 맞지 않습니다.'; // 에러 메시지 반환
            }
            if (arrIp[3] === '0') {
                return 'Prefix 32bit에 0번 IP가 사용될 수 없습니다.'; // 에러 메시지 반환
            }
        }
    
        return ''; // 올바른 IP일 경우 빈 문자열 반환
    };

    const checkPort = (port) => {
        let val;

        val = checkRuleProtocolPort(port);
        if(val.ret !== true) {
            return String(val.str);
        }
        return '';
    }

    const validateIp = (ipStr, ipValue) => {
        let ip = ipValue;
        let ip_valid = true;
        let prfx_len = undefined;
    
        if (ipStr === "ANY") {
            ip = "0.0.0.0";
            ip_valid = true;
            prfx_len = 0;
        } else {
            const validationResult = checkIp(ipStr);
            ip_valid = validationResult === ""; // 올바르면 빈 문자열 반환
    
            if (ip.includes("/")) {
                const [ipPart, prefix] = ip.split("/");
                ip = ipPart;
                prfx_len = parseInt(prefix, 10);
            }
    
            if (!ip_valid) {
                //console.warn(`IP 검증 실패: ${validationResult}`);
            }
        }
    
        return { ip, ip_valid, ...(prfx_len !== undefined && { prfx_len }) };
    };
    
    const validatePort = (portStr) => {
        let port;
        let port_end;
        let port_valid = true;
    
        if (portStr === "ANY") {
            port = 0;
            port_end = 0;
            port_valid = true;
        } else {
            const validationResult = checkPort(portStr);
            if (validationResult === "") {
                if (portStr.includes("~")) {
                    const [startPort, endPort] = portStr.split("~").map(Number);
                    port = startPort;
                    port_end = endPort;
                } else {
                    port = parseInt(portStr, 10);
                    port_end = port;
                }
    
                if (port < 1 || port > 65535 || port_end < 1 || port_end > 65535) {
                    port_valid = false;
                    port = undefined;
                    port_end = undefined;
                }
            } else {
                port_valid = false;
                port = undefined;
                port_end = undefined;
                //console.warn(`Port 검증 실패: ${validationResult}`);
            }
        }
    
        return { ...(port !== undefined && { port }), ...(port_end !== undefined && { port_end }), port_valid };
    };

    const findGroupIdAndValidity = (groupData, targetLabel) => {
        if (targetLabel === "전체") {
            return { id: 0, valid: false };
        }

        if (!targetLabel) return { id: -1, valid: true };
    
        for (const group of groupData) {
            if (group.label === targetLabel) {
                return { id: group.id, valid: true };
            }
            if (group.children && group.children.length > 0) {
                const result = findGroupIdAndValidity(group.children, targetLabel);
                if (result.valid) {
                    return result;
                }
            }
        }
    
        return { id: -1, valid: false };
    };
    
    const checkPolicyData = (data) => {
        let errorState = false; // 에러 상태 여부를 추적

        const updatedExcelData = poliExcel.map(excelItem => {
            //엑셀내에 중복이름 확인
            const duplicateCount = poliExcel.filter(item => item.name === excelItem.name).length;
            //데이터 내에 중복이름 확인
            const isNameMatch = data.some(policyItem => { return policyItem.svc_policy_nm === excelItem.name});

            let name_valid = duplicateCount <= 1 && !isNameMatch;
    
            let chain;
            let chain_valid;
    
            switch (excelItem.chain_str) {
                case CstDef.PROTO_CT_INPUT_STR:
                    chain = CstDef.PROTO_CT_INPUT;
                    chain_valid = true;
                    break;
                case CstDef.PROTO_CT_OUTPUT_STR:
                    chain = CstDef.PROTO_CT_OUTPUT;
                    chain_valid = true;
                    break;
                case CstDef.PROTO_CT_FORWARD_STR:
                    chain = CstDef.PROTO_CT_FORWARD;
                    chain_valid = true;
                    break;
                default:
                    chain = -1;
                    chain_valid = false;
                    break;
            }
    
            // src_ip 검증
            const { ip: src_ip, ip_valid: src_ip_valid, prfx_len: src_prfx_len } = validateIp(excelItem.src_ip_str, excelItem.src_ip);
            // src_port 검증
            const { port: src_port, port_end: src_port_end, port_valid: src_port_valid } = validatePort(excelItem.src_port_str);
            // dst_ip 검증
            const { ip: dst_ip, ip_valid: dst_ip_valid, prfx_len: dst_prfx_len } = validateIp(excelItem.dst_ip_str, excelItem.dst_ip);
            // dst_port 검증
            const { port: dst_port, port_end: dst_port_end, port_valid: dst_port_valid } = validatePort(excelItem.dst_port_str);

            // policyGroup 검증을 위한 각 polg_name 값 확인
            const { id: polg_name1_id, valid: polg_name1_valid } = findGroupIdAndValidity(policyGroup, excelItem.polg_name1);
            const { id: polg_name2_id, valid: polg_name2_valid } = findGroupIdAndValidity(policyGroup, excelItem.polg_name2);
            const { id: polg_name3_id, valid: polg_name3_valid } = findGroupIdAndValidity(policyGroup, excelItem.polg_name3);
            const { id: polg_name4_id, valid: polg_name4_valid } = findGroupIdAndValidity(policyGroup, excelItem.polg_name4);

            // 중복 polg_name 값 확인
            // 중복 polg_name 값 확인
            const polgNames = [excelItem.polg_name1, excelItem.polg_name2, excelItem.polg_name3, excelItem.polg_name4];
            const duplicatePolgNames = polgNames.filter((item, index) => item && polgNames.indexOf(item) !== index); // 중복된 항목 찾기

            // 중복된 경우 해당 polg_name의 valid 값만 false로 설정
            const final_polg_name1_valid = polg_name1_valid && !duplicatePolgNames.includes(excelItem.polg_name1);
            const final_polg_name2_valid = polg_name2_valid && !duplicatePolgNames.includes(excelItem.polg_name2);
            const final_polg_name3_valid = polg_name3_valid && !duplicatePolgNames.includes(excelItem.polg_name3);
            const final_polg_name4_valid = polg_name4_valid && !duplicatePolgNames.includes(excelItem.polg_name4);

            let protocol;
            let protocol_valid;

            switch (excelItem.protocol_str) {
                case CstDef.PROTO_ANY_STR:
                    protocol = CstDef.PROTO_ANY;
                    protocol_valid = true;
                    break;
                case CstDef.PROTO_ICMP_STR:
                    protocol = CstDef.PROTO_ICMP;
                    protocol_valid = true;
                    break;
                case CstDef.PROTO_TCP_STR:
                    protocol = CstDef.PROTO_TCP;
                    protocol_valid = true;
                    break;
                case CstDef.PROTO_UDP_STR:
                    protocol = CstDef.PROTO_UDP;
                    protocol_valid = true;
                    break;
                case CstDef.PROTO_ESP_STR:
                    protocol = CstDef.PROTO_ESP;
                    protocol_valid = true;
                    break;
                case CstDef.PROTO_AH_STR:
                    protocol = CstDef.PROTO_AH;
                    protocol_valid = true;
                    break;
                default:
                    protocol = -1;
                    protocol_valid = false;
                    break;
            }

            let action;
            let action_valid;

            switch (excelItem.action_str) {
                case CstDef.PROTO_AT_ACCEPT_STR:
                    action = CstDef.PROTO_AT_ACCEPT;
                    action_valid = true;
                    break;
                case CstDef.PROTO_AT_DROP_STR:
                    action = CstDef.PROTO_AT_DROP;
                    action_valid = true;
                    break;
                default:
                    action = -1;
                    action_valid = false;
                    break;
            }

            // result 설정: 모든 valid가 true이면 "정상", 하나라도 false이면 "에러"
            const result = name_valid && chain_valid && src_ip_valid && src_port_valid && dst_ip_valid && dst_port_valid &&
            protocol_valid && action_valid && final_polg_name1_valid && final_polg_name2_valid &&
            final_polg_name3_valid && final_polg_name4_valid ? "정상" : "에러";

            // result가 "에러"인 경우 errorState를 true로 설정
            if (result === "에러") {
                errorState = true;
            }
    
            return {
                ...excelItem,
                name_valid,
                chain,
                chain_valid,
                src_ip,
                ...(src_prfx_len !== undefined && { src_prfx_len }),
                src_ip_valid,
                ...(src_port !== undefined && { src_port }),
                ...(src_port_end !== undefined && { src_port_end }),
                src_port_valid,
                dst_ip,
                ...(dst_prfx_len !== undefined && { dst_prfx_len }),
                dst_ip_valid,
                ...(dst_port !== undefined && { dst_port }),
                ...(dst_port_end !== undefined && { dst_port_end }),
                dst_port_valid,
                protocol,
                protocol_valid,
                action,
                action_valid,
                polg_name1_id,
                polg_name1_valid: final_polg_name1_valid,
                polg_name2_id,
                polg_name2_valid: final_polg_name2_valid,
                polg_name3_id,
                polg_name3_valid: final_polg_name3_valid,
                polg_name4_id,
                polg_name4_valid: final_polg_name4_valid,
                result  // result 값을 추가
            };
        });
    
        setPoliExcel(updatedExcelData);
        setHasErrorPOLICY(errorState); 
        console.log('Updated poliExcel:', updatedExcelData);
    };

    const policyCmdOpen = () => {
        setModalPolicyCmd(true);
    }

    const handleNextStep = async () => {
        if (activeStep === 0) {
            await getAllPolicyGroup(); // policyGroup이 업데이트되면 useEffect에서 checkGroupData가 호출됩니다.
        }
        if (activeStep === 1) {
            await getAllPolicy();
        }
        if (activeStep === 2) {
            policyCmdOpen();
            return; // handleNext() 실행을 중단
        }
        handleNext();
    };

    const treeItems = policyGroup ? createTreeItems(policyGroup, []) : [];

    useEffect(() => {
        if (boxRef.current) {
            boxRef.current.setAttribute('inert', 'true');
        }
    }, []);

    useEffect(() => {
        if (policyGroup.length > 0) { 
            console.log('policy Group:', policyGroup);
        }
    }
    , [policyGroup]);

    return (
        <div style={{padding:'20px'}}>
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
            <Box sx={{ width:'100%', padding:'20px', paddingBottom:'0px', boxSizing: 'border-box', height:'590px' , overflow:'auto'}}>
                {activeStep === 0 && (
                    <>
                        <div style={{fontSize:'14px', fontWeight:'bold', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                <div style={{width:'100px', fontWeight:600}}>Policy</div>
                                <div style={{fontSize:'13px', fontWeight:400, whiteSpace:'nowrap'}}>파일을 업로드해서 정책 설정</div>
                            </div>
                            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', width:'auto'}}>
                                <div style={{width:'150px', fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    <Button 
                                        id='Import_policy'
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
                            sx={{ flexGrow: 1, bgcolor: 'background.paper', display: 'flex', width: '100%'}}
                        >
                            <Tabs
                                orientation="vertical"
                                variant="scrollable"
                                value={value}
                                onChange={handleChange}
                                aria-label="Vertical tabs example"
                                sx={{
                                    width:'110px',
                                    borderRight: 1,
                                    borderColor: 'divider',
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
                                <Tab label="정책 그룹" {...a11yProps(0)} />
                                <Tab label="정책" {...a11yProps(1)}/>
                            </Tabs>
                            <TabPanel value={value} index={0} style={{ width: '100%' }}>
                                <Typography component="div" sx={{ fontSize: '20px' }}>
                                    정책 그룹(파일 내용)
                                </Typography>
                                <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'hidden'}}>
                                    <Table sx={{ width: '100%' }}>
                                        <TableHead sx={{borderBottom:'2px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>상위 정책 그룹</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayData.length > 0 ? (
                                                displayData.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.No}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.Group_Name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.Upper_Group_Name}</TableCell>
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
                                {poliGrpExcel.length > 0 && (
                                    <TablePagination
                                        rowsPerPageOptions={[50, 100, { label: 'All', value: -1 }]}
                                        component="div"
                                        count={poliGrpExcel.length}
                                        rowsPerPage={rowsPerPage}
                                        page={page}
                                        onPageChange={handleChangePage}
                                        onRowsPerPageChange={handleChangeRowsPerPage}
                                    />
                                )}
                            </TabPanel>
                            <TabPanel value={value} index={1} style={{ width: '100%' }}>
                                <Typography component="div" sx={{ fontSize: '20px' }}>
                                    정책(파일 내용)
                                </Typography>
                                <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'hidden'}}>
                                    <Table>
                                        <TableHead sx={{borderBottom:'2px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Chain</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SRC IP TYPE</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SRC IP</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SRC PORT TYPE</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SRC PORT</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>DST IP TYPE</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>DST IP</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>DST PORT TYPE</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>DST PORT</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Protocol</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Actions</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>정책 그룹1</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>정책 그룹2</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>정책 그룹3</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>정책 그룹4</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {poliExcel.length > 0 ? (
                                                poliExcel.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.chain_str}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.src_ip_str}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.src_ip}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.src_port_str}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.src_port}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.dst_ip_str}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.dst_ip}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.dst_port_str}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.dst_port}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.protocol_str}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.action_str}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.polg_name1}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.polg_name2}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.polg_name3}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.polg_name4}</TableCell>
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
                            </TabPanel>
                        </Box>
                    </>
                )}

                {activeStep === 1 && (
                    <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                        {/* 2번  */}
                        <Box sx={{ width:'75%',  boxSizing: 'border-box', }}>
                            <Typography component="div" sx={{ fontSize: '20px' }}>
                                Policy Groups(파일내용)
                            </Typography>
                            <Typography component="div">
                                <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'hidden'}}>
                                    <Table>
                                        <TableHead sx={{borderBottom:'1px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>상위 정책 그룹</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>유효성 검사 결과</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {poliGrpExcel.length > 0 ? (
                                                poliGrpExcel.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.No}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.Group_Name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.Upper_Group_Name}</TableCell>
                                                        <TableCell sx={{padding:'2px 8px 2px 16px', fontSize: '12px' }}>
                                                            <div 
                                                                style={{
                                                                    backgroundColor: row.State === "에러" ? '#CE0000' : '#00C853',
                                                                    color: '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 8px', // 내부 여백 추가
                                                                }}
                                                            >
                                                                {row.State}
                                                                {row.Msg !=='' ? ':' : ''}
                                                                {row.Msg}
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
                            </Typography>
                        </Box>
                        <Box sx={{ width:'25%',  boxSizing: 'border-box', borderLeft:'1px solid #dddddd'}}>
                            {policyGroup.length > 0 && (
                                <SimpleTreeView
                                    expandedItems={expandedIds}
                                    onExpandedItemsChange={handleExpandedItemsChange}
                                >
                                    <TreeItem key="0" itemId="0" label="전체"
                                        sx={{ "& .MuiTreeItem-label": { fontSize: "13px" } }}
                                    >
                                        {treeItems}
                                    </TreeItem>
                                </SimpleTreeView>
                            )}
                        </Box>
                    </Box>
                )}

                {activeStep === 2 && (
                    <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                        {/* 3번  */}
                        <Box sx={{ width:'100%',  boxSizing: 'border-box', height:'550px' , overflow:'auto', }}>
                            <Typography component="div" sx={{ fontSize: '20px' }}>
                                Policy(파일내용)
                            </Typography>
                            <Typography component="div">
                                <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'auto'}}>
                                    <Table>
                                        <TableHead sx={{borderBottom:'1px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Chain</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SRC IP</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SRC PORT</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>DST IP</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>DST PORT</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Protocol</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Actions</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>정책 그룹1</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>정책 그룹2</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>정책 그룹3</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>정책 그룹4</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>유효성 결과</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayDataPolicy.length > 0 ? (
                                                displayDataPolicy.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.name_valid ? "inherit" :'#CE0000',
                                                                    color: row.name_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.name}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.chain_valid ? "inherit" :'#CE0000',
                                                                    color: row.chain_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.chain_str}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.src_ip_valid ? "inherit" :'#CE0000',
                                                                    color: row.src_ip_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>{
                                                                    row.src_ip_str === 'ANY' ? 'ANY' : row.src_ip
                                                                }
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.src_port_valid ? "inherit" :'#CE0000',
                                                                    color: row.src_port_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.src_port_str}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.dst_ip_valid ? "inherit" :'#CE0000',
                                                                    color: row.dst_ip_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>{
                                                                    row.dst_ip_str === 'ANY' ? 'ANY' : row.dst_ip
                                                                }
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.dst_port_valid ? "inherit" :'#CE0000',
                                                                    color: row.dst_port_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.dst_port_str}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.protocol_valid ? "inherit" :'#CE0000',
                                                                    color: row.protocol_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.protocol_str}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.action_valid ? "inherit" :'#CE0000',
                                                                    color: row.action_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.action_str}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.polg_name1_valid ? "inherit" :'#CE0000',
                                                                    color: row.polg_name1_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.polg_name1}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.polg_name2_valid ? "inherit" :'#CE0000',
                                                                    color: row.polg_name2_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.polg_name2}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.polg_name3_valid ? "inherit" :'#CE0000',
                                                                    color: row.polg_name3_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.polg_name3}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.polg_name4_valid ? "inherit" :'#CE0000',
                                                                    color: row.polg_name4_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.polg_name4}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'2px 8px 2px 16px', fontSize: '12px', whiteSpace:'nowrap' }}>
                                                            <div 
                                                                style={{
                                                                    backgroundColor: row.result === "에러" ? '#CE0000' : '#00C853',
                                                                    color: '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                                }}
                                                            >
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
                                {poliExcel.length > 0 && (
                                    <TablePagination
                                        rowsPerPageOptions={[50, 100, { label: 'All', value: -1 }]}
                                        component="div"
                                        count={poliExcel.length}
                                        rowsPerPage={rowsPerPagePolicy}
                                        page={pagePolicy}
                                        onPageChange={handleChangepagePolicy}
                                        onRowsPerPageChange={handleChangerowsPerPagePolicy}
                                    />
                                )}
                            </Typography>
                        </Box>
                    </Box>
                )}
            </Box>
            
            <Box sx={{ width: '100%' }}>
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
                        disabled={(activeStep === 0 && !uploadComplete) || (activeStep === 1 && hasErrorPOLG) || (activeStep === 2 && hasErrorPOLICY)} // 첫 스텝이고 importFile이 없을 때만 비활성화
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

            <MultiImportError show={modalMultiVNErr} onHide={() => setModalMultiVNErr(false)} error={errorMsg} clear={clearForm} />
            <BackupPolicyCmd show={modalPolicyCmd} onHide={() => setModalPolicyCmd(false)} poliGrpData={policyGroup} policyData={poliExcel} onReset={handleReset}/>
        </div>
    );
};

export default BackupPolicySetup;