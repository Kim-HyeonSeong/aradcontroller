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
import { SnackbarAlertContext } from '../../../../../actions/SnackbarAlert';
import { ProgressContext } from '../../../../../actions/ProgressAlert';
import * as XLSX from 'xlsx';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Step, StepLabel, Stepper, styled, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tabs, TextField, Typography } from '@mui/material';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem } from '@mui/x-tree-view/TreeItem';
import * as CvtStr from '../../../../../commons/ConvertValStr'
import * as CstDef from '../../../../../commons/CstDef';
import { checkRuleIpType, checkRuleIpPort, checkRulePortType,} from '../../../../../commons/InputRules';
import SesstionError from '../../../../cards/SesstionError';
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';
import * as CvtVngCmd from '../../../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as CvtVnCmd from '../../../../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd';
import * as CvtSgwCmd from '../../../../bulk_cmd/convert/sgw/ConvertSgwCmd';
import * as CvtSnwgCmd from '../../../../bulk_cmd/convert/snw/ConvertServiceNetworkGroupCmd';
import { applyCmd } from '../../../../bulk_cmd/api/ApplyCmdList';

const VN_SHEET1 = '1_VirtualNetwork_Group';
const VN_SHEET2 = '2_VirtualNetwork';

const steps = ['파일 업로드', 'Virtual Network Group', 'Virtual Network'];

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


const BulkVNimport = () => {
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
    const [vnData, setVnData] = useState([]);
    const [vngData, setVngData] = useState([]); // 트리 구조를 저장할 상태
    const [expandedIds, setExpandedIds] = useState(['0']);// 트리 확장 상태 관리
    const [hasErrorVN, setHasErrorVN] = useState(false); // 에러 상태 여부를 추적
    const [hasErrorVNG, setHasErrorVNG] = useState(false); // 에러 상태 여부를 추적


    const [vnGroupExcel, setVNGroupExcel] = useState([]);
    const [vnExcel, setVNExcel] = useState([]);
    
    const [cmdData, setCmdData] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const [pageVN, setPageVN] = useState(0);
    const [rowsPerPageVN, setRowsPerPageVN] = useState(50);

    const { showSnackbar } = useContext(SnackbarAlertContext); 
    const { showProgress, hideProgress } = useContext(ProgressContext);
    
    const acceptedFileTypes = ['.xlsx', '.xls', '.csv'];


    const displayData = rowsPerPage === -1 ? vnGroupExcel : vnGroupExcel.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    const displayDataVN = (rowsPerPageVN === -1 ? vnExcel : vnExcel.slice(pageVN * rowsPerPageVN, pageVN * rowsPerPageVN + rowsPerPageVN));

    const handleImport = (event) => {
        setImportFile(null); // 파일 초기화
        setFileName(''); // 파일 이름 초기화
        const titlePrefix = 'VN';  // id에 따라 제목 설정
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
        setPageVN(0); // 페이지 리셋
        setRowsPerPage(50); // 페이지당 행 수 리셋
        setRowsPerPageVN(50); // 페이지당 행 수 리셋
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

            // 1) 시트명/순서 검증 (필요한 만큼만 검사)
            if (!workbook.SheetNames.length || workbook.SheetNames[0] !== VN_SHEET1) {
                setErrorModal(true);
                setErrorMessage('잘못된 엑셀 파일입니다.');
                hideProgress();
                return;
            }
            // (두 번째 시트도 체크하고 싶다면)
            if (workbook.SheetNames.length > 1 && workbook.SheetNames[1] !== VN_SHEET2) {
                setErrorModal(true);
                setErrorMessage('잘못된 엑셀 파일입니다.');
                hideProgress();
                return;
            }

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
                                id: convertString(row[0]),
                                vng_name: convertString(row[1]),
                                up_vng_name: convertString(row[2]),
                            });
                        }
    
                        setVNGroupExcel(filteredData); // 상태 업데이트
                        console.log('데이터 (시트 1번):', filteredData);
                    } else if (sheetIndex === 1) {
                        // 1. 헤더 추출 (엑셀 3번째 row 기준)
                        const headerRow = jsonData[2].slice(1); // 첫 번째 컬럼 제외
                        const dataRows = jsonData.slice(3);

                        const filteredData = [];
                        for (const row of dataRows) {
                            // 2. 헤더와 row를 매핑하여 객체 생성
                            let item = {};
    
                            headerRow.forEach((header, idx) => {
                                if (header) {
                                    item[header] = convertString(row[idx + 1]); // +1: 첫 컬럼 제외
                                }
                            });

                            // VN_ID가 없거나 빈 문자열이면 break
                            if (!item['VN_ID'] || item['VN_ID'].trim() === '') break;

                            // 3. 필요한 필드만 추출해서 새로운 객체 생성 (Vue 코드와 동일하게)
                            filteredData.push({
                                id: item['No'],
                                vn_id: item['VN_ID'],
                                vn_name: item['VN_Name'],
                                vn_type: item['VN_Type'] || '',
                                sgw_name: item['SGW_Name'],
                                tnl_end_ip: item['TUNNEL_END_IP'],
                                tnl_end_port: item['TUNNEL_END_Port'],
                                nat_use: item['NAT_Use'],
                                nat_ip1: item['NAT_IP_1'],
                                nat_port1: item['NAT_Port_1'],
                                nat_ip2: item['NAT_IP_2'],
                                nat_port2: item['NAT_Port_2'],
                                snwg_name1: item['SNW_Group_Name_1'],
                                snwg_name2: item['SNW_Group_Name_2'],
                                snwg_name3: item['SNW_Group_Name_3'],
                                snwg_name4: item['SNW_Group_Name_4'],
                                snwg_name5: item['SNW_Group_Name_5'],
                                vng_name1: item['VN_Group_Name_1'],
                                vng_name2: item['VN_Group_Name_2'],
                                vng_name3: item['VN_Group_Name_3'],
                                vng_name4: item['VN_Group_Name_4'],
                                vng_name5: item['VN_Group_Name_5'],
                            });
                        }
    
                        setVNExcel(filteredData); // 상태 업데이트
                        console.log('데이터 (시트 2번):', filteredData);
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

    const handleChangePageVN = (event, newPage) => {
        setPageVN(newPage);
    };

    const handleChangeRowsPerPageVN = (event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setRowsPerPageVN(newRowsPerPage);
        setPageVN(0); // 페이지 리셋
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
        setVnData([]);
        setVngData([]);
        setVNGroupExcel([]);
        setVNExcel([]);
        setHasErrorVNG(false);
        setHasErrorVN(false);
        setExpandedIds(['0']);
        setFileName('');
        setImportFile(null);
        setUploadComplete(false);
        setInfoText('*스프레드 시트 파일을 선택해서 업로드 합니다.');
        setInfoTextColor('inherit');
        setPage(0);
        setRowsPerPage(50);
        setPageVN(0);
        setRowsPerPageVN(50);
        setWarningError(false);
        setErrorMessage('');
    };

    const handleNextStep = async () => {
        if (activeStep === 0) {
            //await getAllPolicyGroup(); // policyGroup이 업데이트되면 useEffect에서 checkGroupData가 호출됩니다.
            await getAllVNGroup();
        }
        if (activeStep === 1) {
            try {
                const [vn, sgw, snwg] = await Promise.all([getAllVN(), getAllSGW(), getAllSNWG()]);
                setVnData(vn);
                checkVn({ vn, sgw, snwg });         // 👈 상태 반영 기다리지 말고 로컬 값으로 바로 실행
            } catch (e) {
                setErrorModal(true);
                setErrorMessage(String(e));
            }
        }
        if (activeStep === 2) {
            buildCmdList();
            return; // handleNext() 실행을 중단
        }
        handleNext();

        setPage(0); // 페이지 리셋
        setPageVN(0); // 페이지 리셋
        setRowsPerPage(50); // 페이지당 행 수 리셋
        setRowsPerPageVN(50); // 페이지당 행 수 리셋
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
        let cmd = CvtVnCmd.getVnDownloadBulkTemplateToBulkCmd();
        let ret = await applyCmd(cmd);
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.msg);
            return;
        }
    };

    const getAllVNGroup = async () => {
        let cmd = CvtVngCmd.getVngShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.msg);
            setHasErrorVNG(true);
            return;
        }

        if (ret.data !== null) {
            const vngIdx = Number(ret.id) + 1;
            //setMaxID(vngIdx);

            buildBaseTree(ret.data, vngIdx); // 트리 구조 생성
            // setvngData(tree);
            //setExpandedIds(expanded);
        }
    }

    // 트리 + expanded를 “반환”하도록 변경
    const buildBaseTree = (data, vngIdx) => {
        const expanded = ['0']; // expanded 상태를 관리하기 위한 배열

        const localTree = data; // vngData와 동일한 1차원 배열 구조 유지      // 루트 펼치기 원할 경우

        console.log('buildBaseTree data:', data);
        for (const grp of data) {
            const node = buildTree(grp); // <- 기존 함수 사용
            node.children.push(node);    // 로컬에서만 push (상태 뮤테이션 금지)
            expanded.push(String(node.id));
        }

        setVngData(localTree);      // 한 번에 반영
        setExpandedIds(expanded);

        checkVng(localTree, vngIdx); // 트리 구조를 전달
    }

    const buildTree = (grp) => {
        const expanded = [];

        let temp = {};
        temp.id = grp.id;
        temp.label = grp.label;
        temp.parent_id = grp.parent_id;
        temp.enable = grp.enable;
        temp.add = false;
        temp.children = [];
        if (temp.enable !== CstDef.MODE_ENABLE || temp.add === true) {
            temp.header = 'icon';
        }

        if (grp.children.length > 0) {
            for (let child of grp.children) {
                let temp2 = {};
                temp2 = buildTree(child);
                temp.children.push(temp2);
                //expanded.push(String(temp2.id));
            }
        }

        //setExpandedIds(prev => Array.from(new Set([...prev, ...expanded])));
        return temp;
    }

    const existVngName = (vng, name) => {
        if (vng.label === name) {
            return { exist: true, obj: vng };
        }
        for (let i = 0; i < vng.children.length; i++) {
            let ret = existVngName(vng.children[i], name);
            if (ret.exist === true) {
                return ret;
            }
        }
        return { exist: false, obj: null };
    }

    const checkVng = (localTree, vngIdx) => {
        let expanded = [];
        let id = vngIdx;

        for (let vng of vnGroupExcel) {
            let ok = true;
            let skip = false;
            let str = '';
            let ret_vng = existVngName(localTree[0], vng.vng_name);
        if (ret_vng.exist === true) {
            skip = true;
            str = 'VN 그룹이 존재 합니다.(skip) ';
        }
            let ret_up_vng = existVngName(localTree[0], vng.up_vng_name);
        if (ret_up_vng.exist !== true) {
            ok = false;
            if (skip === true) {
                skip = false;
                str = '상위 VN 그룹이 존재하지 않습니다. ';
            }
        }
        if (ret_vng.exist === true && ret_up_vng.exist === true) {
            if (ret_vng.obj.parent_id !== ret_up_vng.obj.id) {
                ok = false;
                skip = false;
                str = '상하위 VN 그룹이 맞지 않습니다. ';
            }
        }

        if (ok === true && skip !== true) {
            let item = {
                id: id,
                label: vng.vng_name,
                parent_id: ret_up_vng.obj.id,
                enable: ret_up_vng.obj.enable,
                header: 'create',
                add: true,
                children: [],
            };

            if (item.enable !== CstDef.MODE_ENABLE || item.add === true) {
                    item.header = 'icon';
            }

            ret_up_vng.obj.children.push(item);
            expanded.push(String(id));
            id++;
    
            if (item.enable !== CstDef.MODE_ENABLE) {
                vng.result = '정상: 비활성';
            } else {
                vng.result = '정상';
            }
            } else if (skip === true) {
                vng.result = '정상: ' + str;
            } else {
                vng.result = '에러: ' + str;
                setHasErrorVNG(true);
            }
            vng.valid = ok;

            setVngData([...localTree]); // 상태 업데이트
            setExpandedIds(prev => Array.from(new Set([...prev, ...expanded])));
            // console.log(this.vngData[0]);
        }
    }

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
                            color: node.add ? '#30346F' : 'inherit', // 새 노드는 색상 변경
                            fontWeight: node.add ? 'bold' : 'normal' // 새 노드는 bold
                        }}>
                            {node.enable === 1 ? (
                                node.label
                            ) : (
                                <div style={{ display: 'flex', alignItems: 'center', color: node.add ? '#30346F' : '#959595' }}>
                                    <LinkOffIcon sx={{ color: '#959595', marginRight: '4px' }} /> {/* 아이콘 색상 및 간격 설정 */}
                                    <span style={{ color: node.add ? '#30346F' : '#959595' }}>{node.label}</span> {/* 텍스트 색상 설정 */}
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

    const treeItems =  vngData ? createTreeItems(vngData, []) : [];

    const getAllVN = async () => {
        const cmd = CvtVnCmd.getVnShowAllToBulkCmd();
        const ret = await applyCmd(cmd);
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setHasErrorVN(true);
            throw new Error(ret.msg);
        }

        return ret.data ?? [];
    };

    const getAllSGW = async () => {
        const cmd = CvtSgwCmd.getSgwShowAllToBulkCmd();
        const ret = await applyCmd(cmd);
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setHasErrorVN(true);
            throw new Error(ret.msg);
        }

        return ret.data ?? [];
    };

    const getAllSNWG = async () => {
        const cmd = CvtSnwgCmd.getSnwgShowAllToBulkCmd();
        const ret = await applyCmd(cmd);
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setHasErrorVN(true);
            throw new Error(ret.msg);
        }

        return ret.data ?? [];
    };

    const checkVn = ({ vn, sgw, snwg }) => {
        let vnCvtData = []

        for (let vn of vnExcel) {
            // VN 데이터에 대한 검증 로직 추가

            let ret = {};
            let item = {
                id: vn.id,
                vn_id: vn.vn_id,
                vn_name: vn.vn_name,
                vn_type_str: vn.vn_type,
                vn_type: CvtStr.getStrToVnType(vn.vn_type),
                sgw_name: vn.sgw_name,
                tnl_end_ip: vn.tnl_end_ip,
                tnl_end_port: vn.tnl_end_port,
                nat_use_str: vn.nat_use,
                nat_use: CvtStr.getStrToNatUse(vn.nat_use),
                nat_ip_port1_str: convertNatIp(vn.nat_ip1, vn.nat_port1),
                nat_ip_port2_str: convertNatIp(vn.nat_ip2, vn.nat_port2),
                snwg_name1: vn.snwg_name1,
                snwg_name2: vn.snwg_name2,
                snwg_name3: vn.snwg_name3,
                snwg_name4: vn.snwg_name4,
                snwg_name5: vn.snwg_name5,
                vng_name1: vn.vng_name1,
                vng_name2: vn.vng_name2,
                vng_name3: vn.vng_name3,
                vng_name4: vn.vng_name4,
                vng_name5: vn.vng_name5,
            };

            item.vn_id_valid = checkValidVnId(item.id, item.vn_id);
            item.vn_name_valid = checkValidVnName(item.id, item.vn_name);
            item.vn_type_valid = checkValidVnType(item.vn_type);
            ret = checkValidSgwName(sgw, item.sgw_name);
            item.sgw_name_valid = ret.sgw_name_valid;
            item.sgw_id = ret.sgw_name_id;
            item.tnl_end_ip_valid = checkValidTnlEndIp(item.tnl_end_ip);
            item.tnl_end_port_valid = checkValidTnlEndPort(item.tnl_end_port);
            item.nat_use_valid = checkValidNatUse(item.nat_use);

            ret = checkValidNatIpPort(
                item.nat_ip_port1_str,
                item.nat_ip_port2_str
            );

            item.nat_ip_port1_valid = ret.nat_ip_port1_valid;
            item.nat_ip_port2_valid = ret.nat_ip_port2_valid;

            ret = checkValidSnwgName(
                snwg,
                item.snwg_name1,
                item.snwg_name2,
                item.snwg_name3,
                item.snwg_name4,
                item.snwg_name5
            );

            item.snwg_name1_valid = ret.snwg_name1_valid;
            item.snwg_name2_valid = ret.snwg_name2_valid;
            item.snwg_name3_valid = ret.snwg_name3_valid;
            item.snwg_name4_valid = ret.snwg_name4_valid;
            item.snwg_name5_valid = ret.snwg_name5_valid;
            item.snwg_name1_id = ret.snwg_name1_id;
            item.snwg_name2_id = ret.snwg_name2_id;
            item.snwg_name3_id = ret.snwg_name3_id;
            item.snwg_name4_id = ret.snwg_name4_id;
            item.snwg_name5_id = ret.snwg_name5_id;

            ret = checkValidVngName(
                item.vng_name1,
                item.vng_name2,
                item.vng_name3,
                item.vng_name4,
                item.vng_name5
            );

            item.vng_name1_valid = ret.vng_name1_valid;
            item.vng_name2_valid = ret.vng_name2_valid;
            item.vng_name3_valid = ret.vng_name3_valid;
            item.vng_name4_valid = ret.vng_name4_valid;
            item.vng_name5_valid = ret.vng_name5_valid;
            item.vng_name1_id = ret.vng_name1_id;
            item.vng_name2_id = ret.vng_name2_id;
            item.vng_name3_id = ret.vng_name3_id;
            item.vng_name4_id = ret.vng_name4_id;
            item.vng_name5_id = ret.vng_name5_id;
            item.valid = checkValidRow(item);
            item.result = item.valid === true ? '정상' : '에러';

            vnCvtData.push(item);
        }

        setVNExcel(vnCvtData);
    }

    const checkValidVnId = (id, val) => {
        if (val < 16 || val > 65535) {
            return false;
        }
        for (let vn of vnExcel) {
            if (vn.id !== id && vn.vn_id === val) {
            return false;
            }
        }
        for (let vn of vnData) {
            if (vn.vr.id === val) {
            return false;
            }
        }
        return true;
    }

    const checkValidVnName = (id, val) => {
        for (let vn of vnExcel) {
            if (vn.id !== id && vn.vn_name === val) {
            return false;
            }
        }
        for (let vn of vnData) {
            if (vn.vr.name === val) {
            return false;
            }
        }
        return true;
    }

    const checkValidVnType = (val) => {
        let chain_str = CvtStr.getVnTypeToStr(val);
        if (chain_str === 'other') {
            return false;
        }
        return true;
    }

    const checkValidSgwName = (sgwData, val) => {
        for (let sgw of sgwData) {
            if (sgw.gtw.gtw_nm === val) {
            return { sgw_name_valid: true, sgw_name_id: sgw.gtw.gtw_id };
            }
        }
        return { sgw_name_valid: false, sgw_name_id: -1 };
    }

    const checkValidTnlEndIp = (val) => {
        let ret = checkRuleIpType(val);
        if (ret.ret !== true) {
            return false;
        }
        return true;
    }

    const checkValidTnlEndPort = (val) => {
        let ret = checkRulePortType(val);
        if (ret.ret !== true) {
            return false;
        }
        return true;
    }

    const checkValidNatUse = (val) => {
        let chain_str = CvtStr.getNatUseToStr(val);
        if (chain_str === 'other') {
            return false;
        }
        return true;
    }

    const checkValidNatIpPort = (ip_port1, ip_port2) => {
        let ip_port1_valid = true;
        let ip_port2_valid = true;
        let input_ip_port1 = false;
        let input_ip_port2 = false;

        if (ip_port1.length) {
            input_ip_port1 = true;
        }
        if (ip_port2.length) {
            input_ip_port2 = true;
        }

        if (input_ip_port1 === false) {
            if (input_ip_port2) {
            ip_port2_valid = false;
            }
        } else {
            if (input_ip_port2 && ip_port1 === ip_port2) {
                ip_port1_valid = false;
                ip_port2_valid = false;
            } else {
                let val = checkRuleIpPort(ip_port1);

                if (val.ret !== true) {
                    ip_port1_valid = false;
                }
            }
        }

        if (input_ip_port2) {
            let val = checkRuleIpPort(ip_port2);
            if (val.ret !== true) {
            ip_port2_valid = false;
            }
        }

        return {
            nat_ip_port1_valid: ip_port1_valid,
            nat_ip_port2_valid: ip_port2_valid,
        };
    }

    const checkValidSnwgName = (snwg, snwg_name1, snwg_name2, snwg_name3, snwg_name4, snwg_name5) => {
        let snwg_name1_valid = true;
        let snwg_name2_valid = true;
        let snwg_name3_valid = true;
        let snwg_name4_valid = true;
        let snwg_name5_valid = true;
        let snwg_name1_id = -1;
        let snwg_name2_id = -1;
        let snwg_name3_id = -1;
        let snwg_name4_id = -1;
        let snwg_name5_id = -1;
        let input_snwg1 = false;
        let input_snwg2 = false;
        let input_snwg3 = false;
        let input_snwg4 = false;
        let input_snwg5 = false;

        if (snwg_name1.length) {
            input_snwg1 = true;
        }
        if (snwg_name2.length) {
            input_snwg2 = true;
        }
        if (snwg_name3.length) {
            input_snwg3 = true;
        }
        if (snwg_name4.length) {
            input_snwg4 = true;
        }
        if (snwg_name5.length) {
            input_snwg5 = true;
        }

        if (input_snwg1 === false) {
            if (input_snwg2) {
                snwg_name2_valid = false;
            }
            if (input_snwg3) {
                snwg_name3_valid = false;
            }
            if (input_snwg4) {
                snwg_name4_valid = false;
            }
            if (input_snwg5) {
                snwg_name5_valid = false;
            }
        } else {
            if (input_snwg2 && snwg_name1 === snwg_name2) {
                snwg_name1_valid = false;
                snwg_name2_valid = false;
            }
            if (input_snwg3 && snwg_name1 === snwg_name3) {
                snwg_name1_valid = false;
                snwg_name3_valid = false;
            }
            if (input_snwg4 && snwg_name1 === snwg_name4) {
                snwg_name1_valid = false;
                snwg_name4_valid = false;
            }
            if (input_snwg5 && snwg_name1 === snwg_name5) {
                snwg_name1_valid = false;
                snwg_name5_valid = false;
            }

            let ret_snwg = existSnwgName(snwg, snwg_name1);
            console.log(ret_snwg);
            if (ret_snwg.exist === false) {
                snwg_name1_valid = false;
            } else {
                snwg_name1_id = ret_snwg.id;
            }
        }

        if (input_snwg2 === false) {
            if (input_snwg3) {
                snwg_name3_valid = false;
            }
            if (input_snwg4) {
                snwg_name4_valid = false;
            }
            if (input_snwg5) {
                snwg_name5_valid = false;
            }
        } else {
            if (input_snwg3 && snwg_name2 === snwg_name3) {
                snwg_name2_valid = false;
                snwg_name3_valid = false;
            }
            if (input_snwg4 && snwg_name2 === snwg_name4) {
                snwg_name2_valid = false;
                snwg_name4_valid = false;
            }
            if (input_snwg5 && snwg_name2 === snwg_name5) {
                snwg_name2_valid = false;
                snwg_name5_valid = false;
            }
            let ret_snwg = existSnwgName(snwg, snwg_name2);
            console.log(ret_snwg);
            if (ret_snwg.exist === false) {
                snwg_name2_valid = false;
            } else {
                snwg_name2_id = ret_snwg.id;
            }
        }

        if (input_snwg3 === false) {
            if (input_snwg4) {
                snwg_name4_valid = false;
            }
            if (input_snwg5) {
                snwg_name5_valid = false;
            }
        } else {
            if (input_snwg4 && snwg_name3 === snwg_name4) {
                snwg_name3_valid = false;
                snwg_name4_valid = false;
            }
            if (input_snwg5 && snwg_name3 === snwg_name5) {
                snwg_name3_valid = false;
                snwg_name5_valid = false;
            }

            let ret_snwg = existSnwgName(snwg, snwg_name3);
            console.log(ret_snwg);
            if (ret_snwg.exist === false) {
                snwg_name3_valid = false;
            } else {
                snwg_name3_id = ret_snwg.id;
            }
        }

        if (input_snwg4 === false) {
            if (input_snwg5) {
                snwg_name5_valid = false;
            }
        } else {
            if (input_snwg5 && snwg_name4 === snwg_name5) {
                snwg_name4_valid = false;
                snwg_name5_valid = false;
            }

            let ret_snwg = existSnwgName(snwg, snwg_name4);
            console.log(ret_snwg);
            if (ret_snwg.exist === false) {
                snwg_name4_valid = false;
            } else {
                snwg_name4_id = ret_snwg.id;
            }
        }

        if (input_snwg5) {
            let ret_snwg = existSnwgName(snwg, snwg_name5);
            console.log(ret_snwg);
            if (ret_snwg.exist === false) {
                snwg_name5_valid = false;
            } else {
                snwg_name5_id = ret_snwg.id;
            }
        }

        return {
            snwg_name1_valid: snwg_name1_valid,
            snwg_name2_valid: snwg_name2_valid,
            snwg_name3_valid: snwg_name3_valid,
            snwg_name4_valid: snwg_name4_valid,
            snwg_name5_valid: snwg_name5_valid,
            snwg_name1_id: snwg_name1_id,
            snwg_name2_id: snwg_name2_id,
            snwg_name3_id: snwg_name3_id,
            snwg_name4_id: snwg_name4_id,
            snwg_name5_id: snwg_name5_id,
        };
    }

    const checkValidVngName = (vng_name1, vng_name2, vng_name3, vng_name4, vng_name5) => {
        let vng_name1_valid = true;
        let vng_name2_valid = true;
        let vng_name3_valid = true;
        let vng_name4_valid = true;
        let vng_name5_valid = true;
        let vng_name1_id = -1;
        let vng_name2_id = -1;
        let vng_name3_id = -1;
        let vng_name4_id = -1;
        let vng_name5_id = -1;
        let input_vng1 = false;
        let input_vng2 = false;
        let input_vng3 = false;
        let input_vng4 = false;
        let input_vng5 = false;

        if (vng_name1.length) {
            input_vng1 = true;
        }
        if (vng_name2.length) {
            input_vng2 = true;
        }
        if (vng_name3.length) {
            input_vng3 = true;
        }
        if (vng_name4.length) {
            input_vng4 = true;
        }
        if (vng_name5.length) {
            input_vng5 = true;
        }

        if (input_vng1 === false) {
            if (input_vng2) {
                vng_name2_valid = false;
            }
            if (input_vng3) {
                vng_name3_valid = false;
            }
            if (input_vng4) {
                vng_name4_valid = false;
            }
            if (input_vng5) {
                vng_name5_valid = false;
            }
        } else {
            if (vng_name1 === '전체') {
                vng_name1_valid = false;
            }
            if (input_vng2 && vng_name1 === vng_name2) {
                vng_name1_valid = false;
                vng_name2_valid = false;
            }
            if (input_vng3 && vng_name1 === vng_name3) {
                vng_name1_valid = false;
                vng_name3_valid = false;
            }
            if (input_vng4 && vng_name1 === vng_name4) {
                vng_name1_valid = false;
                vng_name4_valid = false;
            }
            if (input_vng5 && vng_name1 === vng_name5) {
                vng_name1_valid = false;
                vng_name5_valid = false;
            }

            let ret_vng = existVngName(vngData[0], vng_name1);
            if (ret_vng.exist === false) {
                vng_name1_valid = false;
            } else {
                vng_name1_id = ret_vng.obj.id;
            }
        }

        if (input_vng2 === false) {
            if (input_vng3) {
                vng_name3_valid = false;
            }
            if (input_vng4) {
                vng_name4_valid = false;
            }
            if (input_vng5) {
                vng_name5_valid = false;
            }
        } else {
            if (vng_name2 === '전체') {
                vng_name2_valid = false;
            }
            if (input_vng3 && vng_name2 === vng_name3) {
                vng_name2_valid = false;
                vng_name3_valid = false;
            }
            if (input_vng4 && vng_name2 === vng_name4) {
                vng_name2_valid = false;
                vng_name4_valid = false;
            }
            if (input_vng5 && vng_name2 === vng_name5) {
                vng_name2_valid = false;
                vng_name5_valid = false;
            }

            let ret_vng = existVngName(vngData[0], vng_name2);
            if (ret_vng.exist === false) {
                vng_name2_valid = false;
            } else {
                vng_name2_id = ret_vng.obj.id;
            }
        }

        if (input_vng3 === false) {
            if (input_vng4) {
                vng_name4_valid = false;
            }
            if (input_vng5) {
                vng_name5_valid = false;
            }
        } else {
            if (vng_name3 === '전체') {
                vng_name3_valid = false;
            }
            if (input_vng4 && vng_name3 === vng_name4) {
                vng_name3_valid = false;
                vng_name4_valid = false;
            }
            if (input_vng5 && vng_name3 === vng_name5) {
                vng_name3_valid = false;
                vng_name5_valid = false;
            }

            let ret_vng = existVngName(vngData[0], vng_name3);
            if (ret_vng.exist === false) {
                vng_name3_valid = false;
            } else {
                vng_name3_id = ret_vng.obj.id;
            }
        }

        if (input_vng4 === false) {
            if (input_vng5) {
                vng_name5_valid = false;
            }
        } else {
            if (vng_name4 === '전체') {
                vng_name4_valid = false;
            }
            if (input_vng5 && vng_name4 === vng_name5) {
                vng_name4_valid = false;
                vng_name5_valid = false;
            }

            let ret_vng = existVngName(vngData[0], vng_name4);
            if (ret_vng.exist === false) {
                vng_name4_valid = false;
            } else {
                vng_name4_id = ret_vng.obj.id;
            }
        }

        if (input_vng5) {
            if (vng_name5 === '전체') {
                vng_name5_valid = false;
            }
            let ret_vng = existVngName(vngData[0], vng_name5);
            if (ret_vng.exist === false) {
                vng_name5_valid = false;
            } else {
                vng_name5_id = ret_vng.obj.id;
            }
        }

        return {
            vng_name1_valid: vng_name1_valid,
            vng_name2_valid: vng_name2_valid,
            vng_name3_valid: vng_name3_valid,
            vng_name4_valid: vng_name4_valid,
            vng_name5_valid: vng_name5_valid,
            vng_name1_id: vng_name1_id,
            vng_name2_id: vng_name2_id,
            vng_name3_id: vng_name3_id,
            vng_name4_id: vng_name4_id,
            vng_name5_id: vng_name5_id,
        };
    }

    const checkValidRow = (data) => {
        if (
            data.vn_id_valid !== true ||
            data.vn_name_valid !== true ||
            data.vn_type_valid !== true ||
            data.sgw_name_valid !== true ||
            data.tnl_end_ip_valid !== true ||
            data.tnl_end_port_valid !== true ||
            data.nat_use_valid !== true ||
            data.nat_ip_port1_valid !== true ||
            data.nat_ip_port2_valid !== true ||
            data.snwg_name1_valid !== true ||
            data.snwg_name2_valid !== true ||
            data.snwg_name3_valid !== true ||
            data.snwg_name4_valid !== true ||
            data.snwg_name5_valid !== true ||
            data.vng_name1_valid !== true ||
            data.vng_name2_valid !== true ||
            data.vng_name3_valid !== true ||
            data.vng_name4_valid !== true ||
            data.vng_name5_valid !== true
        ) {
            setHasErrorVN(true);
            return false;
        }
        return true;
    }

    const existSnwgName = (snwgData, name) => {
        for (let snwg of snwgData) {
            if (snwg.svc_ntwk_group.name === name) {
            return { exist: true, id: snwg.svc_ntwk_group.id };
            }
        }
        return { exist: false, id: null };
    }

    const convertNatIp = (nat_ip, nat_port) => {
        let ip = '0.0.0.0';
        let port = '0';
        if (nat_ip === '' && nat_port === '') {
            return '';
        }
        if (nat_ip) {
            ip = nat_ip;
        }
        if (nat_port) {
            port = nat_port;
        }

        return String(ip) + ':' + String(port);
    }

    const buildCmdList = () => {
        let cmdList = [];

        createCmdListVng(cmdList);
        disableCmdListVng(cmdList);
        createCmdListCheckVnId(cmdList);
        createCmdListVn(cmdList);
        createCmdListMapSgw(cmdList);
        createCmdListMapVng(cmdList);

        setModalBulkCmd(true);
        setCmdData(cmdList);
    }

    const createCmdListVng = (cmdList) => {
        if (vngData.length === 0) {
            return;
        }
        for (let vng of vngData) {
            createCmdListVngProc(vng, cmdList);
        }
    }

    const createCmdListVngProc = (vng, cmdList) => {
        if (vng.add === true) {
            // 정책 그룹 생성 명령어 생성 (CvtVngCmd 대신 직접 구현)
            let cmd = CvtVngCmd.getVngCreateToBulkCmd(vng);
            cmdList.push(cmd);
        }
        
        // 자식 노드들도 재귀적으로 처리
        for (let i = 0; i < vng.children.length; i++) {
            createCmdListVngProc(vng.children[i], cmdList);
        }
    }


    const disableCmdListVng = (cmdList) => {
        if (vngData.length === 0) {
            return;
        }

        for (let vng of vngData) {
            disableCmdListVngProc(vng, cmdList);
        }
    }

    const disableCmdListVngProc = (vng, cmdList) => {
        console.log('vng', vng);
        if (vng.add === true && vng.enable !== CstDef.MODE_ENABLE) {
            let cmd = CvtVngCmd.getVngEnableToBulkCmd(false, vng);
            cmdList.push(cmd);
        }

        for (let i = 0; i < vng.children.length; i++) {
            disableCmdListVngProc(vng.children[i], cmdList);
        }
    }

    const createCmdListCheckVnId = (cmdList) => {
        if (vnExcel.length === 0) {
            return;
        }

        for (let vn of vnExcel) {
            let cmd = CvtVnCmd.getVnExistIdToBulkCmd(vn.vn_id);
            cmdList.push(cmd);
        }
    }

    const createCmdListVn = (cmdList) => {
        if (vnExcel.length === 0) {
            return;
        }

        for (let vn of vnExcel) {
            let sendData = buildVnSendData(vn);
            let cmd = CvtVnCmd.getVnCreateToBulkCmd(sendData);
            cmdList.push(cmd);
        }
    }

    const buildVnSendData = (vn) => {
        let vr = {
            id: Number(vn.vn_id),
            name: vn.vn_name,
        };
        let tnl_end = {
            tunnel_end_ip: vn.tnl_end_ip,
            tunnel_end_port: Number(vn.tnl_end_port),
        };

        let nat_list = [];
        if (vn.nat_use === CstDef.NAT_ENABLE) {
            if (vn.nat_ip_port1_str !== '') {
            const arr = vn.nat_ip_port1_str.split(':');
            nat_list.push({
                priority: Number(1),
                tunnel_end_ip: arr[0],
                tunnel_end_port: Number(arr[1]),
            });
            }
            if (vn.nat_ip_port2_str !== '') {
            const arr = vn.nat_ip_port2_str.split(':');
            nat_list.push({
                priority: Number(2),
                tunnel_end_ip: arr[0],
                tunnel_end_port: Number(arr[1]),
            });
            }
        }
        let sgw = {
            id: vn.sgw_id,
            name: vn.sgw_name,
        };
        let snwg_list = [];
        if (vn.snwg_name1 !== '') {
            snwg_list.push({ id: vn.snwg_name1_id, name: vn.snwg_name1 });
        }
        if (vn.snwg_name2 !== '') {
            snwg_list.push({ id: vn.snwg_name2_id, name: vn.snwg_name2 });
        }
        if (vn.snwg_name3 !== '') {
            snwg_list.push({ id: vn.snwg_name3_id, name: vn.snwg_name3 });
        }
        if (vn.snwg_name4 !== '') {
            snwg_list.push({ id: vn.snwg_name4_id, name: vn.snwg_name4 });
        }
        if (vn.snwg_name5 !== '') {
            snwg_list.push({ id: vn.snwg_name5_id, name: vn.snwg_name5 });
        }

        return {
            vr: vr,
            tunnel_end: tnl_end,
            gtw: sgw,
            snwg_list: snwg_list,
            nat: Number(vn.nat_use),
            nat_tunnel_end_list: nat_list,
        };
    }

    const createCmdListMapSgw = (cmdList) => {
        if (vnExcel.length === 0) {
            return;
        }

        for (let vn of vnExcel) {
            let sendData = buildSgwSendData(vn);
            let cmd = CvtSgwCmd.getSgwMapVnToBulkCmd(sendData);
            cmdList.push(cmd);
        }
    }

    const buildSgwSendData = (vn) => {
        return {
            sgw_id: Number(vn.sgw_id),
            sgw_name: vn.sgw_name,
            vn_id: Number(vn.vn_id),
            vn_name: vn.vn_name,
        };
    }

    const createCmdListMapVng = (cmdList) => {

        if (vnExcel.length === 0) {
            return;
        }

        for (let vn of vnExcel) {
            if (vn.vng_name1) {
                const data = {
                    vng_name : vn.vng_name1,
                    vng_id : Number(vn.vng_name1_id),
                    vn_id : Number(vn.vn_id),
                    vn_name : vn.vn_name,
                }

                let cmd = CvtVngCmd.getVngMapVnToBulkCmdImport(data);

                cmdList.push(cmd);
            }
            if (vn.vng_name2) {
                const data = {
                    vng_name : vn.vng_name2,
                    vng_id : Number(vn.vng_name2_id),
                    vn_id : Number(vn.vn_id),
                    vn_name : vn.vn_name,
                }

                let cmd = CvtVngCmd.getVngMapVnToBulkCmdImport(data);

                cmdList.push(cmd);
            }
            if (vn.vng_name3) {
                const data = {
                    vng_name : vn.vng_name3,
                    vng_id : Number(vn.vng_name3_id),
                    vn_id : Number(vn.vn_id),
                    vn_name : vn.vn_name,
                }

                let cmd = CvtVngCmd.getVngMapVnToBulkCmdImport(data);

                cmdList.push(cmd);
            }
            if (vn.vng_name4) {
                const data = {
                    vng_name : vn.vng_name4,
                    vng_id : Number(vn.vng_name4_id),
                    vn_id : Number(vn.vn_id),
                    vn_name : vn.vn_name,
                }

                let cmd = CvtVngCmd.getVngMapVnToBulkCmdImport(data);

                cmdList.push(cmd);
            }
            if (vn.vng_name5) {
                const data = {
                    vng_name : vn.vng_name5,
                    vng_id : Number(vn.vng_name5_id),
                    vn_id : Number(vn.vn_id),
                    vn_name : vn.vn_name,
                }

                let cmd = CvtVngCmd.getVngMapVnToBulkCmdImport(data);

                cmdList.push(cmd);
            }
        }
    }

    useEffect(() => {
        console.log('vngData', vngData);
        console.log('displayDataVN', displayDataVN);
    }, [vngData, displayDataVN]);

    // useEffect(() => {
    //     if (vngData.length > 0) {
    //         checkVng(); // 내부에서 vngData[0] 사용
    //     }
    // }, [vngData]);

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
                                <div style={{width:'110px', fontWeight:600, padding:'4px 8px', whiteSpace:'nowrap'}}>Virtual Network</div>
                                <div style={{fontSize:'13px', fontWeight:400, whiteSpace:'nowrap', padding:'4px 8px'}}>파일을 업로드해서 가상 네트워크 설정</div>
                            </div>
                            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', width:'auto'}}>
                                <div style={{width:'150px', fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    <Button 
                                        id='Import_VN'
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
                                <Tab label="가상네트워크 그룹" {...a11yProps(0)} sx={{padding: '12px 8px',}}/>
                                <Tab label="가상네트워크" {...a11yProps(1)} sx={{padding: '12px 8px',}}/>
                            </Tabs>
                            <TabPanel value={value} index={0} style={{ 
                                width: 'calc(100% - 110px)', // Tabs 너비만큼 빼기
                                minWidth: 0, // 최소 너비 제한 해제
                                overflow: 'hidden' // TabPanel 자체에서도 overflow 제한
                            }}>
                                <Typography component="div" sx={{ fontSize: '20px' }}>
                                    가상 네트워크 그룹(파일 내용)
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
                                            <TableCell sx={{ p:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', width: '30%' }}>이름</TableCell>
                                            <TableCell sx={{ p:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', width: '60%' }}>상위 VN 그룹</TableCell>
                                        </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayData.length > 0 ? (
                                                displayData.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.vng_name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.up_vng_name}</TableCell>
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
                                {vnGroupExcel.length > 0 && (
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
                                            count={vnGroupExcel.length}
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
                                    가상네트워크(파일 내용)
                                </Typography>
                                <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'auto'}}>
                                    <Table sx={{ width: '100%' }}>
                                        <TableHead sx={{borderBottom:'2px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>ID</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Route</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SGW 이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Tunnel End IP</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Tunnel End Port</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>NAT USE</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>NAT IP1</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>NAT PORT1</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>NAT IP2</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>NAT PORT2</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SNW 그룹1</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SNW 그룹2</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SNW 그룹3</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SNW 그룹4</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SNW 그룹5</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>VN 그룹1</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>VN 그룹2</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>VN 그룹3</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>VN 그룹4</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>VN 그룹5</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayDataVN.length > 0 ? (
                                                displayDataVN.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.vn_id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.vn_name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.vn_type_str}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.sgw_name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.tnl_end_ip}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.tnl_end_port}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.nat_use}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.nat_ip1}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.nat_port1}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.nat_ip2}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.nat_port2}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.snwg_name1}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.snwg_name2}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.snwg_name3}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.snwg_name4}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.snwg_name5}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.vng_name1}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.vng_name2}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.vng_name3}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.vng_name4}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.vng_name5}</TableCell>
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
                                {vnExcel.length > 0 && (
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
                                            count={vnExcel.length}
                                            rowsPerPage={rowsPerPageVN}
                                            page={pageVN}
                                            onPageChange={handleChangePageVN}
                                            onRowsPerPageChange={handleChangeRowsPerPageVN}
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
                        {/* 2번  */}
                        <Box sx={{ width:'75%',  boxSizing: 'border-box', }}>
                            <Typography component="div" sx={{ fontSize: '20px' }}>
                                VN Groups(파일내용)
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
                                            {displayData.length > 0 ? (
                                                displayData.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.vng_name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.up_vng_name}</TableCell>
                                                        <TableCell sx={{padding:'2px 8px 2px 16px', fontSize: '12px' }}>
                                                            <div 
                                                                style={{
                                                                    backgroundColor: row.valid === "false" ? '#CE0000' : '#00C853',
                                                                    color: '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 8px', // 내부 여백 추가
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
                            </Typography>
                        </Box>
                        <Box sx={{ width:'25%',  boxSizing: 'border-box', borderLeft:'1px solid #dddddd'}}>
                            {vngData.length > 0 && (
                                <SimpleTreeView
                                    expandedItems={expandedIds}
                                    onExpandedItemsChange={handleExpandedItemsChange}
                                >
                                    {/* <TreeItem key="0" itemId="0" label="전체"
                                        sx={{ "& .MuiTreeItem-label": { fontSize: "13px" } }}
                                    > */}
                                        {treeItems}
                                    {/* </TreeItem> */}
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
                                VN(파일내용)
                            </Typography>
                            <Typography component="div">
                                <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'auto'}}>
                                    <Table>
                                        <TableHead sx={{borderBottom:'1px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>ID</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Route</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SGW 이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>TUNNEL END IP</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>TUNNEL END PORT</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>NAT 사용</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>NAT IP:PORT1</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>NAT IP:PORT2</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SNW 그룹1</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SNW 그룹2</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SNW 그룹3</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SNW 그룹4</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>SNW 그룹5</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>VN 그룹1</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>VN 그룹2</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>VN 그룹3</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>VN 그룹4</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>VN 그룹5</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px', whiteSpace:'nowrap'}}>유효성 결과</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayDataVN.length > 0 ? (
                                                displayDataVN.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.vn_id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.vn_name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                        <div style={{
                                                                //backgroundColor: row.vn_type_valid ? "inherit" :'#CE0000',
                                                                color: row.vn_type_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                padding: '1px 0px', // 내부 여백 추가
                                                                whiteSpace:'nowrap'
                                                        }}>
                                                            {row.vn_type_str}
                                                        </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.sgw_name_valid ? "inherit" :'#CE0000',
                                                                    color: row.sgw_name_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.sgw_name}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.tnl_end_ip_valid ? "inherit" :'#CE0000',
                                                                    color: row.tnl_end_ip_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.tnl_end_ip}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.tnl_end_port_valid ? "inherit" :'#CE0000',
                                                                    color: row.tnl_end_port_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.tnl_end_port}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.nat_use_valid ? "inherit" :'#CE0000',
                                                                    color: row.nat_use_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.nat_use_str}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.nat_ip_port1_valid ? "inherit" :'#CE0000',
                                                                    color: row.nat_ip_port1_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.nat_ip_port1_str}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.nat_ip_port2_valid ? "inherit" :'#CE0000',
                                                                    color: row.nat_ip_port2_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.nat_ip_port2_str}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.snwg_name1_valid ? "inherit" :'#CE0000',
                                                                    color: row.snwg_name1_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.snwg_name1}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.snwg_name2_valid ? "inherit" :'#CE0000',
                                                                    color: row.snwg_name2_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.snwg_name2}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.snwg_name3_valid ? "inherit" :'#CE0000',
                                                                    color: row.snwg_name3_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.snwg_name3}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.snwg_name4_valid ? "inherit" :'#CE0000',
                                                                    color: row.snwg_name4_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.snwg_name4}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.snwg_name5_valid ? "inherit" :'#CE0000',
                                                                    color: row.snwg_name5_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.snwg_name5}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.vng_name1_valid ? "inherit" :'#CE0000',
                                                                    color: row.vng_name1_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.vng_name1}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.vng_name2_valid ? "inherit" :'#CE0000',
                                                                    color: row.vng_name2_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.vng_name2}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.vng_name3_valid ? "inherit" :'#CE0000',
                                                                    color: row.vng_name3_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.vng_name3}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.vng_name4_valid ? "inherit" :'#CE0000',
                                                                    color: row.vng_name4_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.vng_name4}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.vng_name5_valid ? "inherit" :'#CE0000',
                                                                    color: row.vng_name5_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>
                                                                {row.vng_name5}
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
                                <Divider/>
                                {vnExcel.length > 0 && (
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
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
                                            count={vnExcel.length}
                                            rowsPerPage={rowsPerPageVN}
                                            page={pageVN}
                                            onPageChange={handleChangePageVN}
                                            onRowsPerPageChange={handleChangeRowsPerPageVN}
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
                        disabled={(activeStep === 0 && !uploadComplete) || (activeStep === 1 && hasErrorVNG) || (activeStep === 2 && hasErrorVN)} // 첫 스텝이고 importFile이 없을 때만 비활성화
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

export default BulkVNimport;