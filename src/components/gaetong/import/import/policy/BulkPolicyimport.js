import React, { useContext, useEffect, useRef, useState } from 'react';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import GetAppIcon from '@mui/icons-material/GetApp';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import EditIcon from '@mui/icons-material/Edit';
import AssignmentIcon from '@mui/icons-material/Assignment';
import WarningIcon from '@mui/icons-material/Warning';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import CheckIcon from '@mui/icons-material/Check';
import PropTypes from 'prop-types';
import { applyCmd } from '../../../../bulk_cmd/api/ApplyCmdList';
import { SnackbarAlertContext } from '../../../../../actions/SnackbarAlert';
import { ProgressContext } from '../../../../../actions/ProgressAlert';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Step, StepLabel, Stepper, styled, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tabs, TextField, Typography } from '@mui/material';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem } from '@mui/x-tree-view/TreeItem';
import { getProtoToStr, getChainToStr, getChainIntfToStr, getStrToChainIntf, getActionToStr, getPortRangeToStr, getIpStrPrefixToStr } from '../../../../../commons/ConvertValStr'
import * as XLSX from 'xlsx';
import * as CstDef from '../../../../../commons/CstDef';
import { checkRuleIpPrefix, checkRuleProtocolPort } from '../../../../../commons/InputRules';
import SesstionError from '../../../../cards/SesstionError';
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';
import * as CvtSys from '../../../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import * as CvtDvc from '../../../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as CvtPolgCmd from '../../../../bulk_cmd/convert/pol/ConvertPolicyGroupCmd';
import * as CvtPolCmd from '../../../../bulk_cmd/convert/pol/ConvertPolicyCmd';
import { use } from 'react';


const steps = ['파일 업로드','Policy', 'Policy Group', 'Policy 맵핑'];

const POLICY_SHEET1 = '1_보안정책_목록';
const POLICY_SHEET2 = '2_보안정책그룹_목록';
const POLICY_SHEET3 = '3_Policy_Group_Mapping_Table';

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
            {icon === 1
                ? <EditIcon sx={{fontSize:15}}/>
                : <AssignmentIcon sx={{fontSize:15}}/>
            }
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

const BulkPolicyimport = () => {
    const boxRef = useRef(null);
    const inputRef = useRef(null);
    const [fileName, setFileName] = useState('');
    const [modalImport, setModalImport] = useState(false);
    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [dialogTitle, setDialogTitle] = useState('');     // Dialog 제목 관리
    const [importFile, setImportFile] = useState(null);
    const [uploadComplete, setUploadComplete] = useState(false); 
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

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
    const [hasErrorMAP, setHasErrorMAP] = useState(false); // 에러 상태 여부를 추적

    const [poliGrpExcel, setPoliGrpExcel] = useState([]);
    const [poliExcel, setPoliExcel] = useState([]);
    const [poliMapExcel, setPoliMapExcel] = useState([]);
    const [cmdData, setCmdData] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const [pagePolicy, setPagePolicy] = useState(0);
    const [rowsPerPagePolicy, setRowsPerPagePolicy] = useState(50);
    const [pageGrp, setPageGrp] = useState(0);
    const [rowsPerPageGrp, setRowsPerPageGrp] = useState(50);
    const [pageMap, setPageMap] = useState(0);
    const [rowsPerPageMap, setRowsPerPageMap] = useState(50);

    const { showSnackbar } = useContext(SnackbarAlertContext); 
    const { showProgress, hideProgress } = useContext(ProgressContext);
    
    const acceptedFileTypes = ['.xlsx', '.xls', '.csv'];

    const displayData = rowsPerPage === -1 ? poliGrpExcel : poliGrpExcel.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    const displayDataPolicy = (rowsPerPagePolicy === -1 ? poliExcel : poliExcel.slice(pagePolicy * rowsPerPagePolicy, pagePolicy * rowsPerPagePolicy + rowsPerPagePolicy));
    const displayDataMap = (rowsPerPage === -1 ? poliMapExcel : poliMapExcel.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage));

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

        setPage(0); // 페이지 리셋
        setPagePolicy(0); // 페이지 리셋
        setRowsPerPage(50); // 페이지당 행 수 리셋
        setRowsPerPagePolicy(50); // 페이지당 행 수 리셋
        setPageGrp(0); // 페이지 리셋
        setRowsPerPageGrp(50); // 페이지당 행 수 리셋
        setPageMap(0); // 페이지 리셋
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
    
            workbook.SheetNames.forEach((sheetName) => {
                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
                if (jsonData.length > 0) {
                    const headers = jsonData[2].slice(1).map(header =>
                        header === null || header === undefined || header === '' ? '' : header
                    );
    
                    if (sheetName === POLICY_SHEET1) {
                        const dataRows = jsonData.slice(3).map(row => {
                            const filledRow = Array(headers.length).fill('');
                            row.slice(1).forEach((cell, index) => {
                                filledRow[index] = cell === null || cell === undefined || cell === '' ? '' : cell;
                            });
                            return filledRow;
                        });
    
                        const filteredData = [];
                        for (const row of dataRows) {
                            if (!row[1]) break;
                            filteredData.push({
                                id: row[0],
                                name: row[1],
                                chain_str: row[2],
                                in_interface_str: row[3],
                                out_interface_str: row[4],
                                src_ip_str: row[5] === "MANUAL" ? row[6] : row[5],
                                src_ip: row[6],
                                src_port_str: row[7] === "MANUAL" ? String(row[8]) : row[7],
                                src_port: String(row[8]),
                                dst_ip_str: row[9] === "MANUAL" ? row[10] : row[9],
                                dst_ip: row[10],
                                dst_port_str: row[11] === "MANUAL" ? String(row[12]) : row[11],
                                dst_port: String(row[12]),
                                protocol_str: row[13],
                                action_str: row[14],
                            });
                        }
    
                        setPoliExcel(filteredData);
                        console.log('데이터 (시트 1번):', filteredData);
                    } else if (sheetName === POLICY_SHEET2) {
                        const dataRows = jsonData.slice(3).map(row => {
                            const filledRow = Array(headers.length).fill('');
                            row.slice(1).forEach((cell, index) => {
                                filledRow[index] = cell === null || cell === undefined || cell === '' ? '' : cell;
                            });
                            return filledRow;
                        });
    
                        const filteredData = [];
                        for (const row of dataRows) {
                            if (!row[1]) break;
                            filteredData.push({
                                No: row[0],
                                Group_Name: row[1],
                                Upper_Group_Name: '전체',
                                Assigned_PGW: row[2],
                                State: "",
                                Msg: "",
                            });
                        }
    
                        setPoliGrpExcel(filteredData);
                        console.log('데이터 (시트 2번):', filteredData);
                    } else if (sheetName === POLICY_SHEET3) {
                        const dataRows = jsonData.slice(3).map(row => {
                            const filledRow = Array(headers.length).fill('');
                            row.slice(1).forEach((cell, index) => {
                                filledRow[index] = cell === null || cell === undefined || cell === '' ? '' : cell;
                            });
                            return filledRow;
                        });

                        const filteredData = [];
                        for (const row of dataRows) {
                            if (!row[1]) break;
                            filteredData.push({
                                No: row[0],
                                Group_Name: row[1],
                                Assigned_Policy: row[2],
                            });
                        }
                        setPoliMapExcel(filteredData);
                        console.log('데이터 (시트 3번):', filteredData);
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

    const handleChangePagePolicy = (event, newPage) => {
        setPagePolicy(newPage);
    };

    const handleChangeRowsPerPagePolicy = (event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setRowsPerPagePolicy(newRowsPerPage);
        setPagePolicy(0); // 페이지 리셋
    };

    const handleChangePageGrp = (event, newPage) => {
        setPageGrp(newPage);
    }

    const handleChangeRowsPerPageGrp = (event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setRowsPerPageGrp(newRowsPerPage);
        setPageGrp(0); // 페이지 리셋
    }

    const handleChangePageMap = (event, newPage) => {
        setPageMap(newPage);
    }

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

    const cmdListClose = () => {
        setModalBulkCmd(false);

        clearForm();
        handleReset();
    }

    
    const handleReset = () => {
        setActiveStep(0);
        setValue(0);

        // 데이터 초기화
        setPoliGrpExcel([]);
        setPoliExcel([]);
        setPoliMapExcel([]);
        setHasErrorPOLG(false);
        setHasErrorPOLICY(false);
        setHasErrorMAP(false);
        setMaxID(0);
        setPolicyGroup([]);
        setPolicy([]);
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
        setPageGrp(0);
        setRowsPerPageGrp(50);
        setPageMap(0);
        setRowsPerPageMap(50);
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
        let cmd = CvtPolCmd.getPolDownloadBulkTemplateToBulkCmd();
        let ret = await applyCmd(cmd);
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.msg);
            return;
        }
    };

    const getAllPolicyGroup = async () => {
        let cmd = CvtPolgCmd.getPolgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.msg);
            return;
        }

        console.log('getAllPolicyGroup ret:', ret);

        const pgwList = await getPGWList();
        
        const updatedData = ret.data; //updateShowData(response.data.message);

        setPolicyGroup(updatedData);
        setMaxID(ret.id);

        checkGroupData(updatedData, pgwList);
        const ids = ['0'];
        const addExpandedIds = (node) => {
            if (node.children && node.children.length > 0) {
                ids.push(node.id.toString());
                node.children.forEach(child => addExpandedIds(child));
            }
        };
        updatedData.forEach(row => addExpandedIds(row));
        setExpandedIds(ids); // 초기 expandedIds 설정
    };

    const getAllPolicy = async () => {
        const protoList = await getProtocolInfo();
        let cmd = CvtPolCmd.getPolShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.msg);
            return;
        }

        console.log('getAllPolicy ret:', ret);

        const updatedData = updateShowData(ret.data, protoList);

        // API에서 불러온 데이터를 설정
        setPolicy(updatedData);
        checkPolicyData(updatedData, protoList);
    }

    const updateShowData = (recvData, protoList) => {
        let dummyData = [];
        for (let row of recvData) {
            let temp = { ...row };
            temp.chain_str = getChainToStr(row.chain);
            temp.in_intf_str = getChainIntfToStr(row.intf_in);
            temp.out_intf_str = getChainIntfToStr(row.intf_out);
            temp.src_ip_prefix_str = getIpStrPrefixToStr(row.src_ip, row.src_prfx_len);
            temp.src_ip_type = temp.src_ip_prefix_str === 'ANY' ? '1' : '2';
            temp.src_port_str = getPortRangeToStr(row.src_port, row.src_port_end);
            temp.src_port_type = temp.src_port_str === 'ANY' ? '1' : '2';
            temp.dest_ip_prefix_str = getIpStrPrefixToStr(row.dest_ip, row.dest_prfx_len);
            temp.dest_ip_type = temp.dest_ip_prefix_str === 'ANY' ? '1' : '2';
            temp.dest_port_str = getPortRangeToStr(row.dest_port, row.dest_port_end);
            temp.dest_port_type = temp.dest_port_str === 'ANY' ? '1' : '2';
            temp.protocol_type_str = protoList.find(p => p.proto_num == row.ProtocolType)?.name || row.ProtocolType;
            temp.target_str = getActionToStr(row.target);
            temp.enable = row.enable != null ? row.enable : 1;
            dummyData.push(temp);
        }

        console.log('update Policy:', dummyData);
        return dummyData;
    };

    const getProtocolInfo = async () => {
        let cmd = CvtSys.getSysSetAvailableProtoToBulkCmd('svc_policy');
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }

        if (ret.data) {
            return ret.data;
        }
        return [];
    };

    const getPGWList = async () => {
        let cmd = CvtDvc.getDvcShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }

        if (ret.data) {
            return ret.data;
        }
        return [];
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
                            color: node.isNew ? '#30346F' : 'inherit', // 새 노드는 색상 변경
                            fontWeight: node.isNew ? 'bold' : 'normal' // 새 노드는 bold
                        }}>
                            {node.enable === 1 ? (
                                <span style={{ display: 'flex', alignItems: 'center' }}>
                                    {node.isNew && <CheckIcon sx={{ color: '#30346F', fontSize: 17, marginLeft: '4px' }} />}
                                    {node.label}
                                </span>
                            ) : (
                                <div style={{ display: 'flex', alignItems: 'center', color: node.isNew ? '#30346F' : '#959595' }}>
                                    <LinkOffIcon sx={{ color: '#959595', marginRight: '4px' }} /> {/* 아이콘 색상 및 간격 설정 */}
                                    {node.isNew && <CheckIcon sx={{ color: '#30346F', fontSize: 17, marginLeft: '4px' }} />}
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

    // 1) 트리를 평면화 (부모 라벨 포함)
    const flattenPolicyGroups = (roots = []) => {
        const flat = [];
        const visit = (node, parentLabel = '전체') => {
            flat.push({
            id: Number(node.id),
            label: node.label ?? '',
            parent_id: Number(node.parent_id ?? 0),
            parent_label: parentLabel,
            enable: Number(node.enable ?? 0),
            prefix_label: node.prefix_label ?? '',
            sort: Number(node.sort ?? 0),
            });
            const children = Array.isArray(node.children) ? node.children : [];
            for (const ch of children) visit(ch, node.label ?? parentLabel);
        };
        for (const root of Array.isArray(roots) ? roots : []) visit(root, '전체');
        return flat;
    };

    const checkGroupData = (policyGroupTree, pgwList) => {
        // ---- 기존 콘솔 ----
        console.log('policyGroup:', policyGroupTree);
        console.log('pgwList:', pgwList);
        console.log('poliGrpExcel:', poliGrpExcel);

        let dummyData = [];
        let errorState = false;

        // 2) 평면화
        const flat = flattenPolicyGroups(policyGroupTree);

        // 3) 기존에 존재하는 (부모라벨|자식라벨) 조합 Set
        const existingPairSet = new Set(flat.map(n => `${n.parent_label}|${n.label}`));

        // 4) 존재하는 부모 라벨 Set (부모 존재 검증용). '전체'도 포함
        const existingLabels = new Set(flat.map(n => n.label));
        existingLabels.add('전체');

        // 5) 비활성(=2)인 그룹 라벨 Set (부모 비활성 → 자식도 비활성 전파 목적)
        const disabledLabelSet = new Set(flat.filter(n => n.enable === 2).map(n => n.label));

        // 6) 엑셀 Group_Name 기반 Map (부모가 엑셀에서 먼저 생성될 수도 있으니 부모 존재 체크 시 활용)
        const poliGrpExcelMap = new Map();
        for (const row of poliGrpExcel) {
            poliGrpExcelMap.set(row.Group_Name, row);
        }

        // 7) 엑셀 내부 중복 체크 (같은 (부모|자식) 조합이 여러 번 등장)
        const processedGroups = new Set();

        // 8) 에러 전파용 Set
        const errorGroups = new Set();

        // 9) 엑셀 순회하며 검증
        for (const row of poliGrpExcel) {
            const child = (row.Group_Name ?? '').trim();
            const parent = (row.Upper_Group_Name ?? '').trim();
            const assignedPgw = (row.Assigned_PGW ?? '').trim();
            const key = `${parent}|${child}`;

            let State = '정상';
            let Msg = '';
            let Enable = 1;

            // 9-1) 기존 트리에 이미 있는 조합이면 바로 skip
            if (existingPairSet.has(key)) {
            State = '정상';
            Msg = '정책 그룹이 존재 합니다.(skip)';
            processedGroups.add(key);
            }
            // 9-2) 엑셀 내부 중복 (이미 같은 조합을 처리)
            else if (processedGroups.has(key)) {
            State = '정상';
            Msg = '정책 그룹이 존재 합니다.(skip)';
            }
            // 9-3) 상위 그룹 존재 여부 확인
            else {
            // 부모가 '전체'이거나, 기존트리 라벨에 있거나, 엑셀에서 생성될 예정이면 OK
            const parentExists =
                parent === '전체' ||
                existingLabels.has(parent) ||
                poliGrpExcelMap.has(parent);

            if (!parentExists) {
                State = '에러';
                Msg = '상위 정책 그룹이 존재하지 않습니다.';
                errorState = true;
                errorGroups.add(child);
            } else {
                // 정상 신규
                processedGroups.add(key);

                // 부모가 비활성이면 자식도 비활성 전파
                if (disabledLabelSet.has(parent)) {
                Enable = 2;
                Msg = '비활성';
                }
            }
            }

            // 9-4) Assigned_PGW 검증 (값이 있는 경우만)
            if (State !== '에러' && assignedPgw !== '') {
                const pgwExists = pgwList?.some(p => p.dvc_nm === assignedPgw);
                if (!pgwExists) {
                    State = '에러';
                    Msg = 'PGW이 존재하지 않습니다.';
                    errorState = true;
                }
            }

            dummyData.push({
            ...row,
            State,
            Msg,
            Enable,
            });
        }

        // 10) 에러 부모의 자식도 에러 처리(엑셀 내에서만 전파)
        dummyData = dummyData.map(row => {
            const child = (row.Group_Name ?? '').trim();
            const parent = (row.Upper_Group_Name ?? '').trim();
            if (errorGroups.has(parent)) {
            return {
                ...row,
                State: '에러',
                Msg: '상하위 정책 그룹이 맞지 않습니다.',
            };
            }
            return row;
        });

       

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

    const checkValidInIntf = (chain, val) =>{
      if (chain === CstDef.PROTO_CT_OUTPUT) {
        if (val !== CstDef.PROTO_INTF_ANY) {
          return false;
        }
      }
      return true;
    }

    const checkValidOutIntf = (chain, val) => {
      if (chain === CstDef.PROTO_CT_INPUT) {
        if (val !== CstDef.PROTO_INTF_ANY) {
          return false;
        }
      }
      return true;
    }
    
    const checkPolicyData = (data, protoList) => {
        let errorState = false; // 에러 상태 여부를 추적

        const updatedExcelData = poliExcel.map(excelItem => {
            //엑셀내에 중복이름 확인
            const duplicateCount = poliExcel.filter(item => item.name === excelItem.name).length;
            //데이터 내에 중복이름 확인
            const isNameMatch = data.some(policyItem => { return policyItem.svc_policy_nm === excelItem.name});

            let svc_policy_nm = excelItem.name.trim();
            let name_valid = duplicateCount <= 1 && !isNameMatch;
            let chain;
            let chain_valid;
            let in_interface_valid;
            let out_interface_valid;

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

            // 엑셀 데이터에서 직접 가져오기
            let intf_in = getStrToChainIntf(excelItem.in_interface_str);
            let intf_out = getStrToChainIntf(excelItem.out_interface_str);

            // in_interface_str 검증
            in_interface_valid = checkValidInIntf(chain, intf_in);
            // out_interface_str 검증
            out_interface_valid = checkValidOutIntf(chain, intf_out);

            // src_ip 검증
            const { ip: src_ip, ip_valid: src_ip_valid, prfx_len: src_prfx_len } = validateIp(excelItem.src_ip_str, excelItem.src_ip);
            // src_port 검증
            const { port: src_port, port_end: src_port_end, port_valid: src_port_valid } = validatePort(excelItem.src_port_str);
            // dst_ip 검증
            const { ip: dst_ip, ip_valid: dst_ip_valid, prfx_len: dst_prfx_len } = validateIp(excelItem.dst_ip_str, excelItem.dst_ip);
            // dst_port 검증
            const { port: dst_port, port_end: dst_port_end, port_valid: dst_port_valid } = validatePort(excelItem.dst_port_str);

            // policyGroup 검증을 위한 각 polg_name 값 확인
            // const { id: polg_name1_id, valid: polg_name1_valid } = findGroupIdAndValidity(policyGroup, excelItem.polg_name1);
            // const { id: polg_name2_id, valid: polg_name2_valid } = findGroupIdAndValidity(policyGroup, excelItem.polg_name2);
            // const { id: polg_name3_id, valid: polg_name3_valid } = findGroupIdAndValidity(policyGroup, excelItem.polg_name3);
            // const { id: polg_name4_id, valid: polg_name4_valid } = findGroupIdAndValidity(policyGroup, excelItem.polg_name4);

            // 중복 polg_name 값 확인
            // 중복 polg_name 값 확인
            // const polgNames = [excelItem.polg_name1, excelItem.polg_name2, excelItem.polg_name3, excelItem.polg_name4];
            // const duplicatePolgNames = polgNames.filter((item, index) => item && polgNames.indexOf(item) !== index); // 중복된 항목 찾기

            // 중복된 경우 해당 polg_name의 valid 값만 false로 설정
            // const final_polg_name1_valid = polg_name1_valid && !duplicatePolgNames.includes(excelItem.polg_name1);
            // const final_polg_name2_valid = polg_name2_valid && !duplicatePolgNames.includes(excelItem.polg_name2);
            // const final_polg_name3_valid = polg_name3_valid && !duplicatePolgNames.includes(excelItem.polg_name3);
            // const final_polg_name4_valid = polg_name4_valid && !duplicatePolgNames.includes(excelItem.polg_name4);

            let protocol;
            let protocol_valid;

            const matchedProto = protoList?.find(p => p.name === excelItem.protocol_str);
            if (matchedProto) {
                protocol = matchedProto.proto_num;
                protocol_valid = true;
            } else {
                protocol = -1;
                protocol_valid = false;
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
            protocol_valid && action_valid 
            //&& final_polg_name1_valid && final_polg_name2_valid &&
            //final_polg_name3_valid && final_polg_name4_valid 
            ? "정상" : "에러";

            // result가 "에러"인 경우 errorState를 true로 설정
            if (result === "에러") {
                errorState = true;
            }
    
            return {
                ...excelItem,
                svc_policy_nm,
                name_valid,
                chain,
                chain_valid,
                intf_in,
                in_interface_valid,
                intf_out,
                out_interface_valid,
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
                // polg_name1_id,
                // polg_name1_valid: final_polg_name1_valid,
                // polg_name2_id,
                // polg_name2_valid: final_polg_name2_valid,
                // polg_name3_id,
                // polg_name3_valid: final_polg_name3_valid,
                // polg_name4_id,
                // polg_name4_valid: final_polg_name4_valid,
                result  // result 값을 추가
            };
        });
    
        setPoliExcel(updatedExcelData);
        setHasErrorPOLICY(errorState); 
        console.log('Updated poliExcel:', updatedExcelData);
    };

    const checkMappingData = (poliExcel, policyGroup) => {
        // 트리에서 label 재귀 검색
        const findLabelInTree = (nodes, targetLabel) => {
            for (const node of nodes) {
                if (node.label === targetLabel) return true;
                if (node.children && node.children.length > 0) {
                    if (findLabelInTree(node.children, targetLabel)) return true;
                }
            }
            return false;
        };

        let hasAnyError = false;

        const updatedData = poliMapExcel.map(item => {
            const groupName = (item.Group_Name ?? '').trim();
            const assignedPolicy = (item.Assigned_Policy ?? '').trim();

            // Group_Name 검증: poliGrpExcel 먼저 확인, 없으면 policyGroup 트리 재귀 검색
            let group_valid = poliGrpExcel.some(g => (g.Group_Name ?? '').trim() === groupName);
            if (!group_valid) {
                group_valid = findLabelInTree(policyGroup, groupName);
            }

            // Assigned_Policy 검증: poliExcel의 name 확인
            const assigned_policy_valid = poliExcel.some(p => (p.name ?? '').trim() === assignedPolicy);

            const result = group_valid && assigned_policy_valid ? '정상' : '에러';

            if (result === '에러') {
                hasAnyError = true;
            }

            return { ...item, group_valid, assigned_policy_valid, result };
        });

        // 전부 정상이면 errorState = false, 하나라도 에러면 true
        const errorState = hasAnyError;

        setHasErrorMAP(errorState);
        setPoliMapExcel(updatedData);
        console.log('Updated poliMapExcel:', updatedData);
    }

    const policyCmdOpen = async () => {
        let cmdList = [];

        // 새로운 정책 그룹 트리에서 명령어 생성 (children까지 재귀 수집)
        const collectNewNodes = (nodes) => {
            let result = [];
            for (const node of nodes) {
                if (node.isNew) result.push(node);
                if (node.children && node.children.length > 0) {
                    result = result.concat(collectNewNodes(node.children));
                }
            }
            return result;
        };
        const newPolgTree = collectNewNodes(policyGroup);
        
        if (newPolgTree.length > 0) {
            createCmdListPolg(newPolgTree, cmdList);
            disableCmdListPolg(newPolgTree, cmdList);
        }
        
        createCmdListPol(cmdList);
        createCmdPolicyMapPolg(cmdList);
        await createCmdDvcMapPolg(cmdList);

        console.log('Generated cmdList:', cmdList);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const createCmdListPolg = (newPolgTree, cmdList) => {
        console.log('createCmdListPolg');
        if (newPolgTree.length === 0) {
            return;
        }

        for (let polg of newPolgTree) {
            createCmdListPolgProc(polg, cmdList);
        }
        console.log(cmdList);
    }

    const createCmdListPolgProc = (polg, cmdList) => {
        console.log('createCmdListPolgProc');
        if (polg.isNew === true) {
            // 정책 그룹 생성 명령어 생성 (CvtPolgCmd 대신 직접 구현)
            let cmd = CvtPolgCmd.getPolgCreateToBulkCmd(polg);
            cmdList.push(cmd);
        }
        
        // 자식 노드들도 재귀적으로 처리
        if (polg.children && polg.children.length > 0) {
            for (let i = 0; i < polg.children.length; i++) {
                createCmdListPolgProc(polg.children[i], cmdList);
            }
        }
    }

    const disableCmdListPolg = (newPolgTree, cmdList) => {
        console.log('disableCmdListPolg');
        if (newPolgTree.length === 0) {
            return;
        }

        for (let polg of newPolgTree) {
            disableCmdListPolgProc(polg, cmdList);
        }
        console.log(cmdList);
    }

    const disableCmdListPolgProc = (polg, cmdList) => {
        // 비활성화된 정책 그룹 처리
        if (polg.isNew === true && polg.enable !== CstDef.MODE_ENABLE) {
            let cmd = CvtPolgCmd.getPolgEnableToBulkCmd(polg);
            cmdList.push(cmd);
        }
        
        // 자식 노드들도 재귀적으로 처리
        if (polg.children && polg.children.length > 0) {
            for (let i = 0; i < polg.children.length; i++) {
                disableCmdListPolgProc(polg.children[i], cmdList);
            }
        }
    }

    const createCmdListPol = (cmdList) => {
        console.log('createCmdListPol');
        // 구현 필요
        if (poliExcel.length === 0) {
            return;
        }
        console.log('poliExcel:', poliExcel);

        for (let pol of poliExcel) {
            let cmd = CvtPolCmd.getPolCreateToBulkCmd(pol);
            console.log('Generated cmd for new policy:', cmd);
            cmdList.push(cmd);
        }
    }

    const createCmdPolicyMapPolg = (cmdList) => {
        console.log('createCmdPolicyMapPolg');
        if (poliMapExcel.length === 0) {
            return;
        }

        // policyGroup 트리에서 label로 노드 재귀 검색
        const findNodeByLabelInTree = (nodes, targetLabel) => {
            for (const node of nodes) {
                if (node.label === targetLabel) return node;
                if (node.children && node.children.length > 0) {
                    const found = findNodeByLabelInTree(node.children, targetLabel);
                    if (found) return found;
                }
            }
            return null;
        };

        // Group_Name별로 묶어서 policy_ids 배열 생성
        const groupMap = new Map();
        for (const map of poliMapExcel) {
            if (map.result !== '정상') continue;
            const groupName = (map.Group_Name ?? '').trim();
            const assignedPolicy = (map.Assigned_Policy ?? '').trim();
            if (!groupName || !assignedPolicy) continue;

            if (!groupMap.has(groupName)) {
                groupMap.set(groupName, []);
            }
            groupMap.get(groupName).push(assignedPolicy);
        }

        for (const [groupName, policyNames] of groupMap) {
            // policyGroup 트리에서 polg_id 검색
            const groupNode = findNodeByLabelInTree(policyGroup, groupName);
            if (!groupNode) {
                console.warn(`createCmdPolicyMapPolg: Group_Name '${groupName}'을 policyGroup에서 찾지 못했습니다.`);
                continue;
            }

            const policy_ids = [];

            const sendData = {
                polg_id: groupNode.id,
                polg_name: groupName,
                policy_ids,
            };

            let cmd = CvtPolgCmd.getPolgMapPolToBulkCmdImport(sendData);
            cmdList.push(cmd);
        }
    }

    const createCmdDvcMapPolg = async (cmdList) => {
        if (policyGroup.length === 0) {
            return;
        }

        // PGW 전체 목록 조회
        const pgwList = await getPGWList();
        if (!pgwList || pgwList.length === 0) return;

        // poliGrpExcel: Group_Name → Assigned_PGW 맵
        const grpPgwMap = new Map();
        for (const row of poliGrpExcel) {
            const grpName = (row.Group_Name ?? '').trim();
            const assignedPgw = (row.Assigned_PGW ?? '').trim();
            if (grpName && assignedPgw) {
                grpPgwMap.set(grpName, assignedPgw);
            }
        }

        // policyGroup 트리 재귀 순회
        const traverseTree = (nodes) => {
            for (const node of nodes) {
                const groupName = (node.label ?? '').trim();
                if (!groupName || groupName === '전체') {
                    if (node.children && node.children.length > 0) traverseTree(node.children);
                    continue;
                }

                const assignedPgw = grpPgwMap.get(groupName);
                if (!assignedPgw) {
                    if (node.children && node.children.length > 0) traverseTree(node.children);
                    continue;
                }

                // dvc_nm이 Assigned_PGW와 일치하는 dvc_id 검색
                const matchedDvc = pgwList.find(dvc => (dvc.dvc_nm ?? '').trim() === assignedPgw);
                if (!matchedDvc) {
                    console.warn(`createCmdDvcMapPolg: '${groupName}'에 매핑할 dvc가 없습니다.`);
                    if (node.children && node.children.length > 0) traverseTree(node.children);
                    continue;
                }

                const sendData = {
                    polg_id: node.id,
                    polg_name: groupName,
                    dvc_id: matchedDvc.dvc_id,
                    dvc_name: assignedPgw
                };

                let cmd = CvtPolgCmd.getPolgMapDvcToBulkCmd(sendData);
                cmdList.push(cmd);

                if (node.children && node.children.length > 0) traverseTree(node.children);
            }
        };

        traverseTree(policyGroup);
    }



    const handleNextStep = async () => {
        if (activeStep === 0) {
            await getAllPolicy(); // policyGroup이 업데이트되면 useEffect에서 checkGroupData가 호출됩니다.
        }
        if (activeStep === 1) {
            await getAllPolicyGroup();
        }
        if (activeStep === 2) {
            checkMappingData(poliExcel, policyGroup);
        }
        if (activeStep === 3) {
            policyCmdOpen();
            return; // handleNext() 실행을 중단
        }
        handleNext();

        setPage(0); // 페이지 리셋
        setPagePolicy(0); // 페이지 리셋
        setRowsPerPage(50); // 페이지당 행 수 리셋
        setRowsPerPagePolicy(50); // 페이지당 행 수 리셋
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
                                <div style={{width:'100px', fontWeight:600, padding:'4px 8px'}}>Policy</div>
                                <div style={{fontSize:'13px', fontWeight:400, whiteSpace:'nowrap', padding:'4px 8px'}}>파일을 업로드해서 정책 설정</div>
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
                                <Tab label="정책" {...a11yProps(0)} sx={{padding: '12px 8px',}}/>
                                <Tab label="정책 그룹" {...a11yProps(1)} sx={{padding: '12px 8px',}} />
                                <Tab label="매핑" {...a11yProps(2)} sx={{padding: '12px 8px',}}/>
                            </Tabs>
                            <TabPanel value={value} index={0} style={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
                                <Typography component="div" sx={{ fontSize: '20px' }}>
                                    정책(파일 내용)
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
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Chain</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>In Intf</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Out Intf</TableCell>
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
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {poliExcel.length > 0 ? (
                                                poliExcel.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.id}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.chain_str}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.in_interface_str}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{row.out_interface_str}</TableCell>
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
                                {poliExcel.length > 0 && (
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
                                            count={poliExcel.length}
                                            rowsPerPage={rowsPerPagePolicy}
                                            page={pagePolicy}
                                            onPageChange={handleChangePagePolicy}
                                            onRowsPerPageChange={handleChangeRowsPerPagePolicy}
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
                            <TabPanel value={value} index={1} style={{ 
                                width: 'calc(100% - 110px)', // Tabs 너비만큼 빼기
                                minWidth: 0, // 최소 너비 제한 해제
                                overflow: 'hidden' // TabPanel 자체에서도 overflow 제한
                            }}>
                                <Typography component="div" sx={{ fontSize: '20px' }}>
                                    정책 그룹(파일 내용)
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
                                        <TableHead sx={{height:'30px', borderBottom:'2px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>상위 정책 그룹</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>Connected PGW</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayData.length > 0 ? (
                                                displayData.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.No}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.Group_Name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.Upper_Group_Name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.Assigned_PGW}</TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={4} style={{ textAlign: 'left', padding:'4px 10px', borderBottom:'none' }}>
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
                                {poliGrpExcel.length > 0 && (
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
                                            count={poliGrpExcel.length}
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
                            <TabPanel value={value} index={2} style={{ 
                                width: 'calc(100% - 110px)', // Tabs 너비만큼 빼기
                                minWidth: 0, // 최소 너비 제한 해제
                                overflow: 'hidden' // TabPanel 자체에서도 overflow 제한
                            }}>
                                <Typography component="div" sx={{ fontSize: '20px' }}>
                                    정책 매핑(파일 내용)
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
                                        <TableHead sx={{height:'30px', borderBottom:'2px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>정책그룹 이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>정책 이름</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {displayDataMap.length > 0 ? (
                                                displayDataMap.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.No}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.Group_Name}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.Assigned_Policy}</TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={4} style={{ textAlign: 'left', padding:'4px 10px', borderBottom:'none' }}>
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
                                {poliMapExcel.length > 0 && (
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
                                            count={poliMapExcel.length}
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
                        </Box>
                    </>
                )}
                {activeStep === 1 && (
                    <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                        {/* 3번  */}
                        <Box sx={{ width:'100%',  boxSizing: 'border-box', overflow:'auto', }}>
                            <Typography component="div" sx={{ fontSize: '20px' }}>
                                Policy(파일내용)
                            </Typography>
                            <Typography component="div">
                                <TableContainer sx={{
                                    width:'100%', 
                                    maxWidth: '100%', 
                                    overflow: 'auto',
                                    height : '615px'
                                    }}>
                                    <Table>
                                        <TableHead sx={{borderBottom:'1px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Chain</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>In Intf</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Out Intf</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SRC IP</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>SRC PORT</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>DST IP</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>DST PORT</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Protocol</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Actions</TableCell>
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
                                                                    backgroundColor: row.in_interface_valid ? "inherit" :'#CE0000',
                                                                    color: row.in_interface_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>{
                                                                    row.in_interface_str
                                                                }
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div style={{
                                                                    backgroundColor: row.out_interface_valid ? "inherit" :'#CE0000',
                                                                    color: row.out_interface_valid ? 'inherit' : '#FFFFFF', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                            }}>{
                                                                    row.out_interface_str
                                                                }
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
                                <Divider />
                                {poliExcel.length > 0 && (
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
                                        count={poliExcel.length}
                                        rowsPerPage={rowsPerPagePolicy}
                                        page={pagePolicy}
                                        onPageChange={handleChangePagePolicy}
                                        onRowsPerPageChange={handleChangeRowsPerPagePolicy}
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
                                )}
                            </Typography>
                        </Box>
                    </Box>
                )}
                {activeStep === 2 && (
                    <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                        {/* 2번  */}
                        <Box sx={{ width:'75%',  boxSizing: 'border-box', }}>
                            <Typography component="div" sx={{ fontSize: '20px' }}>
                                Policy Groups(파일내용)
                            </Typography>
                            <Typography component="div">
                                <TableContainer sx={{width:'100%', 
                                    maxWidth: '100%',
                                    overflow: 'hidden',
                                    height : '615px'
                                    }}>
                                    <Table>
                                        <TableHead sx={{borderBottom:'1px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>상위 정책 그룹</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>Connected PGW</TableCell>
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
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.Assigned_PGW}</TableCell>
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
                                <Divider />
                                {poliGrpExcel.length > 0 && (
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
                                        count={poliGrpExcel.length}
                                        rowsPerPage={rowsPerPageGrp}
                                        page={pageGrp}
                                        onPageChange={handleChangePageGrp}
                                        onRowsPerPageChange={handleChangeRowsPerPageGrp}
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
                                )}
                            </Typography>
                        </Box>
                        <Box sx={{ width:'25%',  boxSizing: 'border-box', borderLeft:'1px solid #dddddd'}}>
                            {policyGroup.length > 0 && (
                                <SimpleTreeView
                                    expandedItems={expandedIds}
                                    onExpandedItemsChange={handleExpandedItemsChange}
                                >
                                    {treeItems}
                                </SimpleTreeView>
                            )}
                        </Box>
                    </Box>
                )}
                {activeStep === 3 && (
                    <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                        {/* 3번  */}
                        <Box sx={{ width:'100%',  boxSizing: 'border-box', }}>
                            <Typography component="div" sx={{ fontSize: '20px' }}>
                                정책 Map
                            </Typography>
                            <Typography component="div">
                                <TableContainer sx={{width:'100%', 
                                    maxWidth: '100%', 
                                    overflow: 'hidden',
                                    height : '615px'
                                }}>
                                    <Table>
                                        <TableHead sx={{borderBottom:'1px solid #dddddd'}}>
                                            <TableRow>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px'}}>No</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>정책 그룹 이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>정책 이름</TableCell>
                                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:500, fontSize:'12px'}}>유효성 검사 결과</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {poliMapExcel.length > 0 ? (
                                                poliMapExcel.map((row, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>{row.No}</TableCell>
                                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px'}}>
                                                            <div 
                                                                style={{
                                                                    backgroundColor: row.group_valid === false ? '#CE0000' : 'inherit',
                                                                    color: row.group_valid === false ? '#FFFFFF' : 'inherit', // 텍스트 색상
                                                                    padding: '1px 8px', // 내부 여백 추가
                                                                }}
                                                            >
                                                                {row.Group_Name}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'2px 8px 2px 16px', fontSize: '12px' }}>
                                                            <div 
                                                                style={{
                                                                    backgroundColor: row.assigned_policy_valid === false ? '#CE0000' : 'inherit',
                                                                    color: row.assigned_policy_valid === false ? '#FFFFFF' : 'inherit', // 텍스트 색상
                                                                    padding: '1px 8px', // 내부 여백 추가
                                                                }}
                                                            >
                                                                {row.Assigned_Policy}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'2px 8px 2px 16px', fontSize: '12px' }}>
                                                            <div 
                                                                style={{
                                                                    backgroundColor: row.result === "에러" ? '#CE0000' : '#00C853',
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
                                <Divider />
                                {poliMapExcel.length > 0 && (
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
                                        count={poliMapExcel.length}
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
                        disabled={(activeStep === 0 && !uploadComplete) || (activeStep === 1 && hasErrorPOLICY) || (activeStep === 2 && hasErrorPOLG) || (activeStep === 3 && hasErrorMAP)} // 첫 스텝이고 importFile이 없을 때만 비활성화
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

            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} clear={clearForm} errorMessage={errorMessage}/>
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
        </div>
    );
};

export default BulkPolicyimport;