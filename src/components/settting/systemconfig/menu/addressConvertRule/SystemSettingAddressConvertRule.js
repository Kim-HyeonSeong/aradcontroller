import { Box, Button, ButtonBase, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, styled, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Tabs, TextField, Toolbar, Tooltip, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import CancelIcon from '@mui/icons-material/Cancel';
import AddBoxIcon from '@mui/icons-material/AddBox';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import GetAppIcon from '@mui/icons-material/GetApp';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import EditIcon from '@mui/icons-material/Edit';
import PropTypes from 'prop-types';
import * as XLSX from 'xlsx';
import * as CstDef from '../../../../../commons/CstDef';
import * as CvtSysSetCmd from '../../../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import { getAllowSetting } from '../../../../../service/Service';
import { visuallyHidden } from '@mui/utils';
import { applyCmd } from '../../../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../../../cards/SesstionError';
import React, { useEffect, useState, use, useMemo, useRef, useContext } from 'react';
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';
import EditAddressConvertRule from './EditAddressConvertRule';
import { ProgressContext } from '../../../../../actions/ProgressAlert';
import { SnackbarAlertContext } from '../../../../../actions/SnackbarAlert';
import EditCopyAddressRule from './EditCopyAddressRule';

const SHEET1 = '1_Location_TAG';
const SHEET2 = '2_Addressing_Rule';

const CustomTooltip = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} PopperProps={{
        modifiers: [
            {
                name: 'offset',
                options: {
                    offset: [0, -10], // [수평, 수직] offset 조정 (수직으로 10px 위로 이동)
                },
            },
        ],
    }} />
  ))({
    [`& .MuiTooltip-tooltip`]: {
      backgroundColor: 'rgba(63, 81, 181, 0.9)', // #3F51B5 with 90% opacity
    },
});

function descendingComparator(a, b, orderBy) {
    if (b[orderBy] < a[orderBy]) {
      return -1;
    }
    if (b[orderBy] > a[orderBy]) {
      return 1;
    }
    return 0;
}
  
function getComparator(order, orderBy) {
    return orderBy
      ? order === 'desc'
        ? (a, b) => descendingComparator(a, b, orderBy)
        : (a, b) => -descendingComparator(a, b, orderBy)
      : (a, b) => 0; // orderBy가 빈 문자열이면 정렬하지 않음
}

function stableSort(array, comparator, orderBy) {
    if (!Array.isArray(array)) {
        console.error('Provided data is not an array:', array);
        return [];
    }

    if (!orderBy) {
        return array; // orderBy가 설정되지 않았거나 빈 문자열인 경우, 원본 배열 반환
    }

    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
        const order = comparator(a[0], b[0]);
        if (order !== 0) return order;
        return a[1] - b[1];
    });

    return stabilizedThis.map((el) => el[0]);
}

const headCells = [
    {
        id: 'set_name',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'desc',
        numeric: false,
        disablePadding: true,
        label: '설명',
    },
];

// 테이블 관련
function EnhancedTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell padding="checkbox">
                    <Checkbox
                        color="primary"
                        indeterminate={numSelected > 0 && numSelected < rowCount}
                        checked={rowCount > 0 && numSelected === rowCount}
                        onChange={onSelectAllClick}
                        inputProps={{
                            'aria-label': 'select all desserts',
                        }}
                        sx={{
                            // 체크 상태일 때 색상 변경
                            '&.Mui-checked': {
                              color: '#171C61', // 원하는 색상
                            },
                            // indeterminate 상태일 때 색상 변경
                            '&.MuiCheckbox-indeterminate': {
                              color: '#171C61', // indeterminate 상태의 색상
                            },
                            padding: '4px 10px 4px 10px',
                        }}
                    />
                </TableCell>
                {headCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{fontSize: '13px', whiteSpace: 'nowrap', padding:'4px 10px 4px 0px'}}
                    >
                        <TableSortLabel
                            active={orderBy === headCell.id}
                            direction={orderBy === headCell.id && order !== 'none' ? order : 'asc'}
                            onClick={createSortHandler(headCell.id)}
                        >
                            {headCell.label}
                            {orderBy === headCell.id ? (
                                <Box component="span" sx={visuallyHidden}>
                                    {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                                </Box>
                            ) : null}
                        </TableSortLabel>
                    </TableCell>
                ))}
            </TableRow>
        </TableHead>
    );
}
  
EnhancedTableHead.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};


function EnhancedTableToolbar(props) {
    const { numSelected } = props;
  
    return (
        <Toolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important', // min-height를 30px로 설정
                padding: '0px', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
            }}
        >
            {numSelected > 0 ? (
            <Typography
                sx={{ flex: '1 1 100%', fontSize: '13px' }}
                color="inherit"
                variant="subtitle1"
                component="div"
            >
                {numSelected} records selected.
            </Typography>
            ) : (
            <Typography
                sx={{ 
                    flex: '1 1 100%',
                    padding: '0px', margin: '0px',
                    fontSize: '13px',
                 }}
                variant="h6"
                id="tableTitle"
                component="div"
            >
            </Typography>
            )}
        </Toolbar>
    );
}
  
EnhancedTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

const HoverableDiv = styled(ButtonBase, {
    shouldForwardProp: (prop) => prop !== 'isSliderActive',
        })(({ theme, isSliderActive }) => ({
        width: '100%',
        height: 'auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 16px',
        cursor: 'pointer',
        transition: 'background-color 0.3s ease',
        backgroundColor: 'white',
        borderRadius: '4px',
        ...(isSliderActive ? {} : {
      '&:hover': {
            backgroundColor: '#E8E8E8',
            '& .inner-div': {
                backgroundColor: '#aaaaaa',
            },
        },
        '&:active': {
            backgroundColor: '#D1D1D1',
        },
    })
}));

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
                <Box sx={{ padding:'8px 16px', width:'100%', boxSizing: 'border-box'}}>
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

const SystemSettingAddressConvertRule = ({ locationTag, setLocationTag, onRefreshLocationTag }) => {
    const boxRef = useRef(null);
    const inputRef = useRef(null);
    const [userPerm, setUserPerm] = useState(false);
    const [allRuleData, setAllRuleData] = useState([]);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [selectedRule, setSelectedRule] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearchValue, setDebouncedSearchValue] = useState('');

    //excel upload 관련 상태
    const [fileName, setFileName] = useState('');
    const [infoText, setInfoText] = useState('*스프레드 시트 파일을 선택해서 업로드 합니다.');
    const [infoTextColor, setInfoTextColor] = useState('inherit'); // 기본 색상
    const [importFile, setImportFile] = useState(null);
    const [dialogTitle, setDialogTitle] = useState('');   
    const [uploadComplete, setUploadComplete] = useState(false);
    const [excelSetName, setExcelSetName] = useState('');
    const [excelSetNameValid, setExcelSetNameValid] = useState('정상');

    const [ModalImport, setModalImport] = useState(false);
    const [ModalCopyRule, setModalCopyRule] = useState(false);
    const [ModalEditRule, setModalEditRule] = useState(false);
    const [ModalExcelImportView, setModalExcelImportView] = useState(false);
    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    //Excel 상태 저장
    const [value, setValue] = useState(0);
    const [locationTagPage, setLocationTagPage] = useState(0);
    const [rowsPerPageLocationTag, setRowsPerPageLocationTag] = useState(20);
    const [addressRulePage, setAddressRulePage] = useState(0);
    const [rowsPerPageAddressRule, setRowsPerPageAddressRule] = useState(20);
    
    const [excelLocationTag, setExcelLocationTag] = useState([]);
    const [excelAddressRule, setExcelAddressRule] = useState([]);
    
    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const { showSnackbar } = useContext(SnackbarAlertContext); 
    const { showProgress, hideProgress } = useContext(ProgressContext);

    const acceptedFileTypes = ['.xlsx', '.xls', '.csv', '.xlsm'];
    
    const isSelected = (id) => selected.indexOf(id) !== -1;

    const handleSearch = (event) => {
        const { id, value } = event.target;

        if (id === 'searchValue') {
            setSearchValue(value);
        }
    };

    const handleChange = (event, newValue) => {
        setValue(newValue);

        setLocationTagPage(0); // 페이지 리셋
        setAddressRulePage(0); // 페이지 리셋
        setRowsPerPageLocationTag(20); // 페이지당 행 수 리셋
        setRowsPerPageAddressRule(20); // 페이지당 행 수 리셋
    };

    const handleClick = (event, id) => {
        const selectedIndex = selected.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selected, id);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selected.slice(1));
        } else if (selectedIndex === selected.length - 1) {
            newSelected = newSelected.concat(selected.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selected.slice(0, selectedIndex),
                selected.slice(selectedIndex + 1),
            );
        }
        setSelected(newSelected);
    };

    const handleCheckboxClick = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClick(event, id);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleChangePageLocationTag = (event, newPage) => {
        setLocationTagPage(newPage);
    };

    const handleChangeRowsPerPageLocationTag = (event) => {
        setRowsPerPageLocationTag(parseInt(event.target.value, 10));
        setLocationTagPage(0);
    };

    const handleChangePageAddressRule = (event, newPage) => {
        setAddressRulePage(newPage);
    };

    const handleChangeRowsPerPageAddressRule = (event) => {
        setRowsPerPageAddressRule(parseInt(event.target.value, 10));
        setAddressRulePage(0);
    };

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };
    
    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
          const newSelected = visibleRows.map((n) => n.id);
          setSelected(newSelected);
          return;
        }
        setSelected([]);
    };

    const handleDoubleClick = (row) => {
        setSelectedRule(row);
        setModalEditRule(true);
    };

    const handleButtonNewRule = () => {
        setSelectedRule(null);
        setModalEditRule(true);

    }

    const addLocationTag = () => {
        const newTagNumber = locationTag.length + 1;
        const newTag = {
            id: Date.now(),
            name: `TAG ${newTagNumber}`,
            value: ''
        };
        setLocationTag([...locationTag, newTag]);
    }

    const removeLocationTag = (id) => {
        const filteredTags = locationTag.filter(tag => tag.id !== id);
        // 삭제 후 남은 태그들의 이름을 순차적으로 재정렬
        const renumberedTags = filteredTags.map((tag, index) => ({
            ...tag,
            name: `TAG ${index + 1}`
        }));
        setLocationTag(renumberedTags);
    }

    const handleLocationTagChange = (id, value) => {
        setLocationTag(locationTag.map(tag => 
            tag.id === id ? { ...tag, value } : tag
        ));
    }

    const handleButtonDeleteRule = async () => {
        let cmdList = [];

        for (const ruleId of selected) {
            const ruleData = allRuleData.find(item => item.id === ruleId);

            if (ruleData) {
                const sendData = {
                    addr_id: ruleData.id,
                    set_name: ruleData.set_name,
                }
                const cmd = CvtSysSetCmd.getSysSetAddressingRuleDeleteToBulkCmd(sendData);
                cmdList.push(cmd);
            }
        }
        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const handleButtonCopyRule = () => {
        const selectedRule = allRuleData.find(item => item.id === selected[0]);
        setSelectedRule(selectedRule);
        setModalCopyRule(true);
    }

    const handleImport = (event) => {
        setImportFile(null); // 파일 초기화
        setFileName(''); // 파일 이름 초기화
        const titlePrefix = 'Address Rule';  // id에 따라 제목 설정
        setDialogTitle(`${titlePrefix} Upload`);  // 다이얼로그 제목 설정
        setModalImport(true);  // 다이얼로그 열기
    };

    const handleClose = () => {
        clearForm();
        setModalImport(false);
    };

    const handleViewClose = () => {
        setValue(0); // 탭 초기화
        setAddressRulePage(0); // 페이지 리셋
        setLocationTagPage(0); // 페이지 리셋

        setRowsPerPageAddressRule(20); // 페이지당 행 수 리셋
        setRowsPerPageLocationTag(20); // 페이지당 행 수 리셋

        setExcelAddressRule([]); // Excel 데이터 초기화
        setExcelLocationTag([]); // Excel 데이터 초기화
        
        setModalExcelImportView(false);
    }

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
        let cmdList= [];

        if (selected.length === 0) {
            setErrorMessage('규칙을 선택해주세요.');
            setErrorModal(true);
            return;
        }

        for (const ruleId of selected) {
            const ruleData = allRuleData.find(item => item.id === ruleId);
            let cmd = CvtSysSetCmd.getSysSetAddressingRuleExportToBulkCmd(ruleData);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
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

            //console.log('File selected:', file); // 파일 선택 확인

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
                setInfoText('스프레드 시트 파일만 업로드 가능(*.xlsx, *.xls, *.csv, *.xlsm)');
                showSnackbar('스프레드 시트 파일만 업로드 가능(*.xlsx, *.xls, *.csv, *.xlsm)', 'error');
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

    const downloadTemplate = async () => {
        let cmd = CvtSysSetCmd.getSysSetAddressingRuleTemplateToBulkCmd();
        let ret = await applyCmd(cmd);
       
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
    };

    const getHeaderRow = (sheet) => {
        const headers = [];
        if (!sheet || !sheet['!ref']) return headers;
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

    const readerData = async () => {
        if (!importFile) {
            console.error('파일이 없습니다.');
            return;
        }
    
        showProgress('circular', '파일 업로드 중...'); // Progress 시작
    
        const reader = new FileReader();

        reader.onload = (e) => {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array', bookVBA: true });

            // 1) 시트명/순서 검증 (필요한 만큼만 검사)
            if (!workbook.SheetNames.length || workbook.SheetNames[1] !== SHEET1) {
                setErrorModal(true);
                setErrorMessage('잘못된 엑셀 파일입니다.');
                hideProgress();
                return;
            }
            // (두 번째 시트도 체크하고 싶다면)
            if (workbook.SheetNames.length > 2 && workbook.SheetNames[2] !== SHEET2) {
                setErrorModal(true);
                setErrorMessage('잘못된 엑셀 파일입니다.');
                hideProgress();
                return;
            }

            // 데이터 파싱 및 상태 저장
            let sheetData = [];
            let locationTagData = [];
            let ruleData = [];

            if (workbook.SheetNames.length > 0) {
                for (let idx = 0; idx < workbook.SheetNames.length; idx++) {
                    const firstSheetName = workbook.SheetNames[idx];
                    console.log(firstSheetName);
                    const worksheet = workbook.Sheets[firstSheetName];
                    console.log('worksheet', worksheet);
                    const header = getHeaderRow(worksheet);
                    const result = XLSX.utils.sheet_to_json(worksheet, { range: 2 });
                    console.log('header', header);
                    console.log('results', result);

                    sheetData.push({
                        name: firstSheetName,
                        header: header,
                        data: result,
                    });

                    if (firstSheetName === SHEET1) {
                        locationTagData = result
                        .filter(item => item['TAG Name'] !== undefined && item['TAG Name'] !== null && item['TAG Name'] !== '')
                        .map(item => ({
                            tag_no: item['TAG No.'],
                            tag_name: item['TAG Name'],
                        }));
                    } else if (firstSheetName === SHEET2) {
                        // 컬럼 인덱스 (A=0 기준)
                        // B=1:No.  C=2:Rule Name  D=3:Classification  E=4:Octet Name
                        // F=5:Input Type  G=6:START_IP  H=7:END_IP  I=8:Modify Rule
                        // J=9:Result START  K=10:Result END  L=11:Descriptions
                        // N=13:동정보 START  O=14:동정보 END
                        const rawRows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

                        // Input Type 문자열 → CstDef 숫자 변환
                        const inputTypeStrToCode = (str) => {
                            const s = String(str).trim().toLowerCase();
                            if (s === 'fixed')   return CstDef.INPUT_FIXED;
                            if (s === 'range')   return CstDef.INPUT_RANGE;
                            if (s.startsWith('network')) return CstDef.INPUT_NETWORK;
                            return CstDef.INPUT_DEFAULT;
                        };

                        let parsedRuleData = {};
                        let ruleIndex = 0;

                        // 데이터는 Excel 5행(index 4)부터 시작
                        const dataStartIdx = 4;
                        let currentKey = null;
                        let octetSeq = 0;
                        let skipCurrentRule = false;

                        for (let r = dataStartIdx; r < rawRows.length; r++) {
                            const row = rawRows[r];

                            const noVal      = row[1];   // B: No.
                            const ruleName   = row[2];   // C: Rule Name
                            const octetName  = row[4];   // E: Octet Name (Location TAG)
                            const inputType  = row[5];   // F: Input Type
                            const startIp    = row[6];   // G: Input Data START_IP
                            const endIp      = row[7];   // H: Input Data END_IP
                            const modifyRule = row[8];   // I: Modify Rule
                            const desc       = row[11];  // L: Descriptions

                            // No. 값이 있는 행 = 새 Rule 시작
                            if (noVal !== '' && noVal !== undefined) {
                                // 헤더 행("Rule Name") 스킵
                                if (String(ruleName).trim() === 'Rule Name') continue;

                                currentKey = ruleIndex;
                                parsedRuleData[currentKey] = {
                                    rule_name: String(ruleName).trim(),
                                    description: desc !== '' && desc !== undefined ? String(desc).trim() : '',
                                    octets: []
                                };
                                ruleIndex++;
                                octetSeq = 0;
                                skipCurrentRule = false;
                            }

                            // Octet 행 처리 (currentKey가 설정된 경우)
                            if (currentKey !== null && !skipCurrentRule &&
                                octetName !== '' && octetName !== undefined) {

                                // START_IP가 없으면 이후 행 저장 중단
                                if (startIp === '' || startIp === undefined) {
                                    skipCurrentRule = true;
                                    continue;
                                }

                                octetSeq++;
                                const inputTypeStr  = String(inputType).trim();
                                const inputTypeCode = inputTypeStrToCode(inputTypeStr);
                                const endVal   = (endIp   !== '' && endIp   !== undefined) ? String(endIp)   : null;
                                const formula   = (modifyRule !== '' && modifyRule !== undefined) ? String(modifyRule) : '0';

                                parsedRuleData[currentKey].octets.push({
                                    seq:           octetSeq,
                                    octet_name:    String(octetName).trim(),
                                    input_type:    inputTypeCode,
                                    input_type_str: inputTypeStr,
                                    start_val:     String(startIp),
                                    end_val:       endVal,
                                    formula:       formula,
                                });
                            }
                        }

                        ruleData = parsedRuleData;
                        //console.log('ruleData', ruleData);
                    }
                }
            }
            console.log('Original Ids', locationTag);
            console.log('locationTagData', locationTagData);
            //locaionTag 유효성 검사
            const locationTagValid = validateLocationTags(locationTagData);
            console.log('ruleData', ruleData);
            //rule data 유효성 검사
            const ruleValid = validateAddressRule(ruleData, locationTagData);

            // set_name 설정 (파일명에서 확장자 제거)
            const fileName = importFile ? importFile.name.replace(/\.[^/.]+$/, '') : '';
            setExcelSetName(fileName);

            // set_name 중복 검증
            const isDuplicateSetName = allRuleData.some(rs => rs.set_name === fileName);
            setExcelSetNameValid(isDuplicateSetName ? '에러' : '정상');

            hideProgress(); // 로딩 종료
            setUploadComplete(locationTagValid && ruleValid && !isDuplicateSetName); // set_name 중복도 체크
            setModalImport(false); // 다이얼로그 닫기
            setModalExcelImportView(true); // Excel 데이터 검토 모달 열기
        };
    
        reader.onerror = (error) => {
            // 파일 읽기 중 에러가 발생했을 때 처리
            setErrorModal(true);
            setErrorMessage('파일을 읽는 중 에러가 발생했습니다.');
            hideProgress();
        };
    
        reader.readAsArrayBuffer(importFile);
    }

    const validateLocationTags = (tags) => {
        // tag_name 기준 중복 카운트
        const nameCount = {};
        tags.forEach(tag => {
            const key = String(tag.tag_name).trim();
            nameCount[key] = (nameCount[key] || 0) + 1;
        });

        const validated = tags.map(tag => ({
            ...tag,
            result: nameCount[String(tag.tag_name).trim()] > 1 ? '에러' : '정상'
        }));

        setExcelLocationTag(validated);

        // 에러가 하나도 없으면 true, 있으면 false 반환
        return validated.every(tag => tag.result === '정상');
    }

    const validateAddressRule = (rules, locationTagData) => {
        // ── 1. Rule Name 중복 검사 (엑셀 내부 + 기존 DB) ──────────────────────────────────
        const ruleNameCount = {};
        
        // 엑셀에서 가져온 Rule Name 카운트
        Object.values(rules).forEach(rule => {
            const key = String(rule.rule_name).trim();
            ruleNameCount[key] = (ruleNameCount[key] || 0) + 1;
        });
        
        // 기존 DB에 저장된 Rule Set 하위의 Rule Name과 비교
        allRuleData.forEach(ruleSet => {
            (ruleSet.rules || []).forEach(existingRule => {
                const key = String(existingRule.rule_name).trim();
                ruleNameCount[key] = (ruleNameCount[key] || 0) + 1;
            });
        });

        // ── 2. 유효한 Octet Name 목록 (SHEET1 tag_name 기준) ─────────────────────
        const validOctetNames = new Set(
            (locationTagData || []).map(tag => String(tag.tag_name).trim())
        );

        // ── 3. 유효한 Input Type 문자열 목록 ───────────────────────────────────────
        const validInputTypes = new Set([
            CstDef.INPUT_FIXED_STR,
            CstDef.INPUT_RANGE_STR,
            CstDef.INPUT_NETWORK_STR,
        ]);

        const validated = [];

        Object.entries(rules).forEach(([key, rule]) => {
            // 1) Rule Name 유효성
            const rule_name_valid = ruleNameCount[String(rule.rule_name).trim()] > 1 ? '에러' : '정상';

            // Octet 별 검사
            const validatedOctets = rule.octets.map(octet => {
                // 2) Octet Name 유효성
                const octet_name_valid = validOctetNames.has(String(octet.octet_name).trim()) ? '정상' : '에러';

                // 3) Input Type 유효성
                const input_type_valid = validInputTypes.has(String(octet.input_type_str).trim()) ? '정상' : '에러';

                // 4) Input Data 유효성
                //    - Fixed / Network : start_val 만 있으면 정상
                //    - Range           : start_val + end_val 모두 있어야 정상
                let input_data_valid = '정상';
                const hasStart = octet.start_val !== null && octet.start_val !== undefined && String(octet.start_val).trim() !== '';
                const hasEnd   = octet.end_val   !== null && octet.end_val   !== undefined && String(octet.end_val).trim()   !== '';
                if (octet.input_type === CstDef.INPUT_RANGE) {
                    if (!hasStart || !hasEnd) input_data_valid = '에러';
                } else {
                    if (!hasStart) input_data_valid = '에러';
                }

                // 5) offset_val 수식 파서
                //    input 값에 수식을 적용: "*10+6", "/10+2", "/(10+2)", "-1000" 등
                //    실제 수학 연산 순서를 따름: 괄호 → 곱셈/나눗셈 → 덧셈/뺄셈
                const applyFormula = (inputVal, formula) => {
                    const input = parseFloat(inputVal);
                    if (isNaN(input)) return null;
                    const rawStr = String(formula ?? '0').trim();
                    if (rawStr === '0' || rawStr === '') return input;

                    // input 값을 수식 앞에 붙여서 완전한 수식 생성
                    // 예: input=100, formula="/10+2" → "100/10+2"
                    // 예: input=1, formula="*10+6" → "1*10+6"
                    const expr = String(input) + rawStr.replace(/[x×]/g, '*').replace(/÷/g, '/');

                    // 허용 문자만 포함되어 있는지 검증 (숫자, 연산자, 괄호, 공백, 소수점)
                    if (!/^[\d+\-*/().  ]+$/.test(expr)) return null;

                    // 수식 평가 (재귀 하강 파서)
                    let pos = 0;
                    const peek = () => expr[pos];
                    const next = () => expr[pos++];

                    const parseNumber = () => {
                        let numStr = '';
                        while (pos < expr.length && (expr[pos] >= '0' && expr[pos] <= '9' || expr[pos] === '.')) {
                            numStr += next();
                        }
                        return parseFloat(numStr);
                    };

                    const parseFactor = () => {
                        if (peek() === '(') {
                            next(); // '('
                            const val = parseExpr();
                            next(); // ')'
                            return val;
                        }
                        // 단항 마이너스
                        if (peek() === '-') {
                            next();
                            return -parseFactor();
                        }
                        if (peek() === '+') {
                            next();
                            return parseFactor();
                        }
                        return parseNumber();
                    };

                    const parseTerm = () => {
                        let val = parseFactor();
                        while (pos < expr.length && (peek() === '*' || peek() === '/')) {
                            const op = next();
                            const right = parseFactor();
                            if (op === '*') val *= right;
                            else val /= right;
                        }
                        return val;
                    };

                    const parseExpr = () => {
                        let val = parseTerm();
                        while (pos < expr.length && (peek() === '+' || peek() === '-')) {
                            const op = next();
                            const right = parseTerm();
                            if (op === '+') val += right;
                            else val -= right;
                        }
                        return val;
                    };

                    try {
                        const result = parseExpr();
                        return Number.isInteger(result) ? result : Math.round(result);
                    } catch (e) {
                        return null;
                    }
                };

                // 6) Result 계산 및 유효성
                const result_start_val = applyFormula(octet.start_val, octet.formula);

                let result_end_val = null;
                if (hasEnd) {
                    result_end_val = applyFormula(octet.end_val, octet.formula);
                }

                let result_val_valid = '정상';
                if (result_start_val === null || result_start_val < 0 || result_start_val > 255) {
                    result_val_valid = '에러';
                }
                if (result_end_val !== null && (result_end_val < 0 || result_end_val > 255)) {
                    result_val_valid = '에러';
                }

                return {
                    ...octet,
                    octet_name_valid,
                    input_type_valid,
                    input_data_valid,
                    result_start_val,
                    result_end_val,
                    result_val_valid,
                };
            });

            // 전체 result_valid
            const hasError =
                rule_name_valid === '에러' ||
                validatedOctets.some(o =>
                    o.octet_name_valid === '에러' ||
                    o.input_type_valid === '에러' ||
                    o.input_data_valid === '에러' ||
                    o.result_val_valid === '에러'
                );

            validated.push({
                ...rule,
                rule_name_valid,
                result: hasError ? '에러' : '정상',
                octets: validatedOctets,
            });
        });

        console.log('validateAddressRule result', validated);
        setExcelAddressRule(validated);

        // 에러가 하나도 없으면 true, 있으면 false 반환
        return validated.every(rule => rule.result === '정상');
    }

    const handleImportSubmit = async () => {
        let cmd;
        let cmdList = [];

        const sendTagData = excelLocationTag
            .filter(tag => tag.tag_name && tag.tag_name.trim() !== '')
            .map((tag, index) => ({
                Id: index < locationTag.length ? locationTag[index].id : 0,
                Name: tag.tag_name
            }));

            cmd = CvtSysSetCmd.getSysSetLocationTagModifyToBulkCmd(sendTagData);
            cmdList.push(cmd);

        // Rule 데이터가 있을 때만 Address Rule 생성 명령 추가
        if (excelAddressRule && excelAddressRule.length > 0) {
            const sendData = buildSendData();
            cmd = CvtSysSetCmd.getSysSetAddressingRuleCreateToBulkCmd(sendData);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        handleViewClose();
        setModalExcelImportView(false); // Excel 데이터 검토 모달 닫기
        setModalBulkCmd(true); // 명령어 확인 모달 열기
    }

    const buildSendData = () => {
        return {
            id: null,
            set_name: excelSetName,
            description: '',
            rules: excelAddressRule.map((rule, index) => ({
                priority: index,
                rule_name: String(rule.rule_name || ''),
                description: String(rule.description || ''),
                octets: (rule.octets || []).map(octet => ({
                    seq: Number(octet.seq),
                    octet_name: String(octet.octet_name || ''),
                    input_type: Number(octet.input_type),
                    start_val: Number(octet.start_val) || 0,
                    end_val: (octet.end_val === 'none' || octet.end_val === null || octet.end_val === undefined || octet.end_val === '') ? null : Number(octet.end_val),
                    formula: String(octet.formula || ''),
                    result_start: Number(octet.result_start_val) || 0,
                    result_end: (octet.result_end_val === null || octet.result_end_val === undefined || octet.result_end_val === '') ? null : (Number(octet.result_end_val) || 0),
                })),
            })),
        };
    }

    const cmdListClose = () => {
        setCmdData([]);
        setModalBulkCmd(false);
        clearData();
        // BulkCmd 완료 후 API에서 최신 데이터를 새로 받아 업데이트
        if (onRefreshLocationTag) {
            onRefreshLocationTag();
        }
        getAllAddressRule();
    }

    const clearForm = () => {
        setFileName('');
        setImportFile(null);
        // 파일 선택 시 텍스트를 원상태로 변경
        setInfoText('*스프레드 시트 파일을 선택해서 업로드 합니다.');
        setInfoTextColor('inherit');
    }

    const handleFileUploadClick = () => {
        if (inputRef.current) {
            inputRef.current.click();
        }
    };

    const clearData = () => {
        setSelected([]);
        setSelectedRule(null);
        setExcelLocationTag([]);
        setExcelAddressRule([]);
        setExcelSetName('');
        setExcelSetNameValid('정상');
    }

    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ?   allRuleData.filter(row => {
                    const searchLower = debouncedSearchValue.toLowerCase();

                    return (
                        (row.set_name && row.set_name.toLowerCase().includes(searchLower)) ||
                        (row.description && row.description.toLowerCase().includes(searchLower))
                    );
                })
            : allRuleData;
    
        setFilteredRows(result);

        return rowsPerPage === -1
        ? result
        : stableSort(result, getComparator(order, orderBy), orderBy)
        .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [allRuleData, order, orderBy, page, rowsPerPage, debouncedSearchValue]);

    //API 호출 관련 함수
    const getAllAddressRule = async () => {
        let cmd = CvtSysSetCmd.getSysSetAddressingRuleShowToBulkCmd();
        let ret = await applyCmd(cmd);
       
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        setAllRuleData(ret.data);
        setSelected([]);
    }

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    useEffect(() => {
        getAllAddressRule();
    }, []);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchValue(searchValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchValue]); // searchValue가 변경될 때마다 호출

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Typography component='div' sx={{border:'1px solid #DDDDDD', flexShrink: 0}}>
                <HoverableDiv component="div">
                    <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: '14-px', color: 'inherit' }}>Location</div>
                        <div style={{ fontSize: '12px', color: '#757575', whiteSpace: 'nowrap' }}>Location Tag.</div>
                    </div>
                    <div style={{
                        display: 'flex', 
                        flexDirection: 'column', 
                        justifyContent: 'flex-end', 
                        alignItems: 'flex-end',
                        width: '100%', 
                        borderRadius: '4px',
                        gap: '8px'
                    }}>
                        <div style={{
                            display:'flex',
                            flexWrap: 'wrap',
                            justifyContent:'flex-end',
                            alignItems:'center',
                            gap: '8px',
                            width: '100%'
                        }}>
                            {locationTag.map((tag) => (
                                <div key={tag.id} style={{ 
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                }}>
                                    <div style={{ fontSize: '14px', color: '#757575', minWidth: '50px' }}>
                                        {tag.name}
                                    </div>
                                    <TextField
                                        size="small"
                                        variant="standard"
                                        value={tag.value}
                                        onChange={(e) => handleLocationTagChange(tag.id, e.target.value)}
                                        sx={{ width: '80px' }}
                                    />
                                    <IconButton 
                                        size="small" 
                                        onClick={() => removeLocationTag(tag.id)}
                                        sx={{padding:'2px'}}
                                    >
                                        <CancelIcon sx={{
                                            fontSize:'20px', 
                                        }}/>
                                    </IconButton>
                                </div>
                            ))}
                            <IconButton 
                                size="small" 
                                onClick={addLocationTag}
                                sx={{padding:'2px'}}
                            >
                                <AddBoxIcon sx={{
                                    fontSize:'30px',
                                    color:'#3F51B5', 
                                    '&:hover': { color: '#5A6ABE'},
                                }}/>
                            </IconButton>
                        </div>
                    </div>
                </HoverableDiv>
                <Divider />
                <HoverableDiv component="div">
                    <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: '14-px', color: 'inherit' }}>ADDRESS 변환 규칙 설정</div>
                        <div style={{ fontSize: '12px', color: '#757575', whiteSpace: 'nowrap' }}>위치 정보 추출을 위한 Addressing Rule 설정.</div>
                    </div>

                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', width:'auto'}}>
                        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', width:'auto', marginRight:'30px', gap:'10px'}}>
                            <div style={{fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                                <CustomTooltip title="선택한 항목의 규칙을 엑셀 파일로 다운로드 합니다."
                                    disableInteractive
                                >
                                    <span>
                                        <Button
                                            id='ExportRule'
                                            variant="contained"
                                            onClick={handleExport}
                                            disabled={selected.length === 0}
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
                                    </span>
                                </CustomTooltip>
                            </div>
                            <div style={{fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                                <CustomTooltip title="Excel 파일을 업로드하여 규칙을 추가합니다."
                                    disableInteractive
                                >
                                    <span>      
                                        <Button 
                                            id='ImportRule'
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
                                    </span>
                                </CustomTooltip>
                            </div>
                            <div style={{fontSize:'10px', fontWeight:600, display:'flex', justifyContent:'left', alignItems:'center'}}>
                                <CustomTooltip title="Excel 파일 양식 다운로드"
                                    disableInteractive
                                >
                                    <span>             
                                        <Button
                                            id='TemplateRule'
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
                                    </span>
                                </CustomTooltip>
                            </div>
                        </div>

                        <div>
                            <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                <InputLabel
                                    htmlFor="searchValue"
                                    shrink={searchValue !== ''}
                                    sx={{
                                        fontSize: '14px',
                                        transform: searchValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                        '&.Mui-focused': {
                                            transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                        },
                                    }}
                                >
                                    Search
                                </InputLabel>
                                <Input
                                    autoComplete='off'
                                    id="searchValue"
                                    value={searchValue || ''}
                                    onChange={handleSearch}
                                    endAdornment={
                                        <InputAdornment position="end">
                                            <IconButton>
                                                <SearchIcon sx={{padding:'0px'}}/>
                                            </IconButton>
                                        </InputAdornment>
                                    }
                                    sx={{
                                        height: '30px',
                                        fontSize: '14px',
                                        '&.MuiInput-root': {
                                            marginTop: '0px',
                                        },
                                        '&.MuiInputBase-root': {
                                            marginTop: '0px',
                                        }
                                    }}
                                />
                            </FormControl>
                        </div>
                    </div>
                </HoverableDiv>
            </Typography>

            <TableContainer sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                <Table stickyHeader aria-label="sticky table" sx={{ minWidth: 650 }}>
                    <EnhancedTableHead
                        numSelected={selected.length}
                        order={order}
                        orderBy={orderBy}
                        onSelectAllClick={handleSelectAllClick}
                        onRequestSort={handleRequestSort}
                        rowCount={visibleRows.length}
                    />
                    <TableBody>
                    {
                        visibleRows && visibleRows.length > 0 ? (
                            visibleRows?.map((row, index) => {
                                const isItemSelected = isSelected(row.id);
                                const labelId = `enhanced-table-checkbox-${index}`;

                                return (
                                    <React.Fragment key={row.id}>
                                        <TableRow
                                            hover
                                            role="checkbox"
                                            aria-checked={isItemSelected}
                                            tabIndex={-1}
                                            key={row.id}
                                            selected={isItemSelected}
                                            onDoubleClick={() => handleDoubleClick(row)}
                                            sx={{ cursor: 'pointer',
                                                height: '30px',
                                                '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                    fontSize: '13px',
                                                    '& > *': { borderBottom: 'unset' }  
                                                },
                                            }}
                                        >
                                            <TableCell padding="checkbox"
                                                sx={{height:'30px'}}
                                            >
                                                <Checkbox
                                                    color="primary"
                                                    checked={isItemSelected}
                                                    onClick={(event) => handleClick(event, row.id)}
                                                    inputProps={{
                                                    'aria-labelledby': labelId,
                                                    }}
                                                    sx={{
                                                        padding:'4px 10px',
                                                        '&.Mui-checked': {
                                                            color: '#171C61', // 원하는 색상
                                                        },
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell
                                                component="th"
                                                id={labelId}
                                                scope="row"
                                                padding="none"
                                                sx={{paddingRight:'10px'}}
                                            >
                                                {row.set_name}
                                                </TableCell>
                                                <TableCell padding="none" sx={{paddingRight:'10px'}} align="left">{row.description}</TableCell>
                                            </TableRow>
                                        </React.Fragment>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'left' }}>
                                            <WarningIcon />
                                            &nbsp;
                                            <Typography variant="subtitle1" sx={{ fontSize: '14px' }}>No data available</Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table> 
                </TableContainer>
                <Divider />
                <div style={{maxHeight:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', flexShrink: 0}}>
                    <EnhancedTableToolbar numSelected={selected.length} />
                    <TablePagination
                        sx={{ width: 'auto', display: 'flex', justifyContent: 'flex-end',
                            '.MuiToolbar-root': {
                            minHeight: '30px',
                            '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                lineHeight: '1.4375em',
                                margin: '0',
                                fontSize: '13px',
                            },
                            '.MuiTablePagination-input': {
                                height: '30px',
                                fontSize: '13px',
                            },
                            '.MuiSelect-select': {
                                fontSize: '13px',
                            },
                            '.MuiIconButton-root': {
                                padding: '5px',
                            }
                        }}}
                        rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]}
                        component="div"
                        count={filteredRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
            <Divider />
            <div style={{display:'flex', justifyContent:'left', alignItems:'center', padding:'10px'}}>
                <Button 
                    variant="contained" 
                    sx={{
                        margin:'0px 5px', 
                        padding:'4px 8px', 
                        fontSize:'13px',
                        minWidth:'40px',
                        height:'28px',
                        background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                    }}
                    onClick={handleButtonNewRule}
                >
                    NEW
                </Button>
                
                <EditAddressConvertRule
                    show={ModalEditRule}
                    onHide={() => setModalEditRule(false)}
                    onRefresh={getAllAddressRule}
                    editRule={selectedRule}
                    editStatus={selectedRule !== null}
                />

                <Button
                    variant="contained"
                    sx={{
                        margin:'0px 5px', 
                        padding:'4px 8px', 
                        fontSize:'13px',
                        minWidth:'40px',
                        height:'28px',
                        background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                    }}
                    onClick={handleButtonDeleteRule}
                    disabled={selected.length === 0}
                >
                    DELETE
                </Button>
                
                <Button
                    variant="contained"
                    sx={{
                        margin:'0px 5px', 
                        padding:'4px 8px', 
                        fontSize:'13px',
                        minWidth:'40px',
                        height:'28px',
                        background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                    }}
                    onClick={handleButtonCopyRule}
                    disabled={selected.length !== 1}
                >
                    COPY
                </Button>
            </div>

            <Dialog 
                open={ModalImport} 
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
                <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px 0px'}}>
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
                        onClick={readerData}
                        color="primary"
                        variant="contained"
                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >
                        확인
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={ModalExcelImportView}
                onClose={handleViewClose}
                PaperProps={{
                    sx: {
                        minWidth: '1400px',
                        height: '90vh',
                        maxHeight: '90vh',
                    },
                }}
            >
                <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px'}}>
                    Excel Import Data Review
                </DialogTitle>
                <DialogContent sx={{ paddingTop:'10px !important', padding:'0px 8px', overflow: 'hidden'}}>
                    <Box
                        sx={{ flex: 1, bgcolor: 'background.paper', display: 'flex', width: '100%', overflow: 'hidden', minHeight: 0, height: '100%' }}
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
                            <Tab label="Location Tag" {...a11yProps(0)} sx={{padding: '12px 8px', fontSize: '13px', fontWeight:'bold'}}/>
                            <Tab label="Address Rule" {...a11yProps(1)} sx={{padding: '12px 8px', fontSize: '13px', fontWeight:'bold'}} />
                        </Tabs>
                        <TabPanel value={value} index={0} style={{ width: '100%', minWidth: 0, overflow: 'hidden', height: '100%'}}>
                            <Typography component="div" sx={{ fontSize: '17px'}}>
                                Location Tag
                            </Typography>
                            <Divider sx={{marginBottom:'10px' }}/>
                            <TableContainer 
                                sx={{ 
                                    //border: '1px solid rgba(224, 224, 224, 1)',
                                    overflowY: 'auto',
                                    maxHeight: 'calc(90vh - 200px)',
                            }}>
                                <Table
                                    sx={{ minWidth: 750, border: '1px solid rgba(224, 224, 224, 1)'}}
                                    stickyHeader aria-label="sticky table"
                                    size={'small'}
                                >
                                    <TableHead sx={{borderBottom:'2px solid #dddddd'}}>
                                        <TableRow>
                                            <TableCell sx={{padding:'2px 8px 2px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>No</TableCell>
                                            <TableCell sx={{padding:'2px 8px 2px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Tag Name</TableCell>
                                            <TableCell sx={{padding:'2px 8px 2px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>유효성 결과</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {excelLocationTag && excelLocationTag.length > 0 ? (
                                            excelLocationTag.map((row, index) => (
                                                <TableRow key={index} sx={{ height: '30.57px', '& .MuiTableCell-root': { fontSize: '13px', '& > *': { borderBottom: 'unset' } } }}>
                                                    <TableCell sx={{padding:'2px 8px 2px 16px', fontSize: '12px', whiteSpace:'nowrap' }}>{index + 1}</TableCell>
                                                    <TableCell sx={{padding:'2px 8px 2px 16px', fontSize: '12px', whiteSpace:'nowrap' }}>{row.tag_name}</TableCell>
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
                                                <TableCell colSpan={2} style={{ textAlign: 'left', padding:'4px 10px', borderBottom:'none' }}>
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
                            {excelLocationTag.length > 0 && (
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
                                rowsPerPageOptions={[20, 50, 100, { label: 'All', value: -1 }]}
                                component="div"
                                count={excelLocationTag.length}
                                rowsPerPage={rowsPerPageLocationTag}
                                page={locationTagPage}
                                onPageChange={handleChangePageLocationTag}
                                onRowsPerPageChange={handleChangeRowsPerPageLocationTag}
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
                        </TabPanel>
                        <TabPanel value={value} index={1} style={{ width: '100%', minWidth: 0, overflow: 'hidden', height: '100%' }}>
                            <Typography component="div" sx={{ fontSize: '17px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span>Address Rule</span>
                                <span style={{ fontSize: '13px', color: '#666' }}>Set Name:</span>
                                <input
                                    type="text"
                                    value={excelSetName}
                                    onChange={(e) => {
                                        const newName = e.target.value;
                                        setExcelSetName(newName);
                                        const isDuplicate = allRuleData.some(rs => rs.set_name === newName.trim());
                                        setExcelSetNameValid(isDuplicate || newName.trim() === '' ? '에러' : '정상');
                                        setUploadComplete(
                                            excelLocationTag.every(t => t.result === '정상') &&
                                            excelAddressRule.every(r => r.result === '정상') &&
                                            !isDuplicate && newName.trim() !== ''
                                        );
                                    }}
                                    style={{
                                        fontSize: '14px',
                                        padding: '4px 8px',
                                        border: `1px solid ${excelSetNameValid === '에러' ? '#CE0000' : '#ccc'}`,
                                        borderRadius: '4px',
                                        outline: 'none',
                                        minWidth: '200px',
                                    }}
                                />
                                {excelSetNameValid === '에러' && (
                                    <span style={{
                                        fontSize: '12px',
                                        color: '#CE0000',
                                        backgroundColor: '#CE0000',
                                        color: '#fff',
                                        padding: '2px 8px',
                                        borderRadius: '3px',
                                    }}>
                                        {excelSetName.trim() === '' ? '이름을 입력하세요' : '중복된 Set Name'}
                                    </span>
                                )}
                                {excelSetNameValid === '정상' && (
                                    <span style={{
                                        fontSize: '12px',
                                        backgroundColor: '#00C853',
                                        color: '#fff',
                                        padding: '2px 8px',
                                        borderRadius: '3px',
                                    }}>
                                        정상
                                    </span>
                                )}
                            </Typography>
                            <Divider sx={{marginBottom:'10px' }}/>
                            <TableContainer 
                                sx={{ 
                                    //border: '1px solid rgba(224, 224, 224, 1)',
                                    overflowY: 'auto',
                                    maxHeight: 'calc(90vh - 200px)',
                            }}>
                                <Table
                                    sx={{ minWidth: 750, border: '1px solid rgba(224, 224, 224, 1)'}}
                                    stickyHeader aria-label="sticky table"
                                    size={'small'}
                                >
                                    <TableHead sx={{borderBottom:'2px solid #dddddd'}}>
                                        <TableRow>
                                            <TableCell rowSpan={2} sx={{padding:'2px 8px 2px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', verticalAlign:'middle'}}>No</TableCell>
                                            <TableCell rowSpan={2} sx={{padding:'2px 8px 2px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', verticalAlign:'middle'}}>Rule Name</TableCell>
                                            <TableCell rowSpan={2} sx={{padding:'2px 8px 2px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', verticalAlign:'middle'}}>Octet Name</TableCell>
                                            <TableCell rowSpan={2} sx={{padding:'2px 8px 2px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', verticalAlign:'middle'}}>Input Type</TableCell>
                                            <TableCell colSpan={2} align="center" sx={{padding:'2px 8px 2px 8px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', borderBottom:'1px solid rgba(224,224,224,1)'}}>Input Data</TableCell>
                                            <TableCell rowSpan={2} sx={{padding:'2px 8px 2px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', verticalAlign:'middle'}}>Modify Rule</TableCell>
                                            <TableCell colSpan={2} align="center" sx={{padding:'2px 8px 2px 8px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', borderBottom:'1px solid rgba(224,224,224,1)'}}>Result</TableCell>
                                            <TableCell rowSpan={2} sx={{padding:'2px 8px 2px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', verticalAlign:'middle'}}>Desc</TableCell>
                                            <TableCell rowSpan={2} sx={{padding:'2px 8px 2px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', verticalAlign:'middle'}}>유효성 결과</TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell sx={{padding:'2px 8px 2px 8px', fontWeight:600, fontSize:'11px', whiteSpace:'nowrap', color:'#555555', top:'29px', backgroundColor:'#fff'}}>START IP</TableCell>
                                            <TableCell sx={{padding:'2px 8px 2px 8px', fontWeight:600, fontSize:'11px', whiteSpace:'nowrap', color:'#555555', top:'29px', backgroundColor:'#fff'}}>END IP</TableCell>
                                            <TableCell sx={{padding:'2px 8px 2px 8px', fontWeight:600, fontSize:'11px', whiteSpace:'nowrap', color:'#555555', top:'29px', backgroundColor:'#fff'}}>START IP</TableCell>
                                            <TableCell sx={{padding:'2px 8px 2px 8px', fontWeight:600, fontSize:'11px', whiteSpace:'nowrap', color:'#555555', top:'29px', backgroundColor:'#fff'}}>END IP</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {excelAddressRule && excelAddressRule.length > 0 ? (
                                            excelAddressRule.map((rule, ruleIdx) => (
                                                rule.octets.map((octet, octetIdx) => (
                                                    <TableRow key={`${ruleIdx}-${octetIdx}`} sx={{ height: '30.57px', '& .MuiTableCell-root': { fontSize: '13px', '& > *': { borderBottom: 'unset' } } }}>
                                                        {octetIdx === 0 && (
                                                            <TableCell rowSpan={rule.octets.length} sx={{padding:'2px 8px 2px 16px', fontSize:'12px', whiteSpace:'nowrap', verticalAlign:'middle'}}>{ruleIdx + 1}</TableCell>
                                                        )}
                                                        {octetIdx === 0 && (
                                                            <TableCell rowSpan={rule.octets.length} sx={{padding:'2px 8px 2px 16px', fontSize:'12px', whiteSpace:'nowrap', verticalAlign:'middle'}}>
                                                                <div 
                                                                    style={{
                                                                        backgroundColor: rule.rule_name_valid === "에러" ? '#CE0000' : 'inherit',
                                                                        color: rule.rule_name_valid === "에러" ? '#FFFFFF' : 'inherit', // 텍스트 색상
                                                                        padding: '1px 0px', // 내부 여백 추가
                                                                        whiteSpace:'nowrap'
                                                                    }}
                                                                >
                                                                    {rule.rule_name} 
                                                                </div>
                                                            </TableCell>
                                                        )}
                                                        <TableCell sx={{padding:'2px 8px 2px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div 
                                                                style={{
                                                                    backgroundColor: octet.octet_name_valid === "에러" ? '#CE0000' : 'inherit',
                                                                    color: octet.octet_name_valid === "에러" ? '#FFFFFF' : 'inherit', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                                }}
                                                            >
                                                                {octet.octet_name}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'2px 8px 2px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div
                                                                style={{
                                                                    backgroundColor: octet.input_type_valid === "에러" ? '#CE0000' : 'inherit',
                                                                    color: octet.input_type_valid === "에러" ? '#FFFFFF' : 'inherit', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                                }}
                                                            >
                                                                {octet.input_type_str}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'2px 8px 2px 8px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div
                                                                style={{
                                                                    backgroundColor: octet.input_data_valid === "에러" ? '#CE0000' : 'inherit',
                                                                    color: octet.input_data_valid === "에러" ? '#FFFFFF' : 'inherit', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                                }}
                                                            >
                                                                {octet.start_val}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'2px 8px 2px 8px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div
                                                                style={{
                                                                    backgroundColor: octet.input_data_valid === "에러" ? '#CE0000' : 'inherit',
                                                                    color: octet.input_data_valid === "에러" ? '#FFFFFF' : 'inherit', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                                }}
                                                            >
                                                                {octet.end_val}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'2px 8px 2px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div
                                                                style={{
                                                                    backgroundColor: octet.formula_valid === "에러" ? '#CE0000' : 'inherit',
                                                                    color: octet.formula_valid === "에러" ? '#FFFFFF' : 'inherit', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                                }}
                                                            >
                                                                {octet.formula}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'2px 8px 2px 8px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div
                                                                style={{
                                                                    backgroundColor: octet.result_valid === "에러" ? '#CE0000' : 'inherit',
                                                                    color: octet.result_valid === "에러" ? '#FFFFFF' : 'inherit', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                                }}
                                                            >
                                                                {octet.result_start_val}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell sx={{padding:'2px 8px 2px 8px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                                            <div
                                                                style={{
                                                                    backgroundColor: octet.result_valid === "에러" ? '#CE0000' : 'inherit',
                                                                    color: octet.result_valid === "에러" ? '#FFFFFF' : 'inherit', // 텍스트 색상
                                                                    padding: '1px 0px', // 내부 여백 추가
                                                                    whiteSpace:'nowrap'
                                                                }}
                                                            >
                                                                {octet.result_end_val}
                                                            </div>
                                                        </TableCell>
                                                        {octetIdx === 0 && (
                                                            <TableCell rowSpan={rule.octets.length} sx={{padding:'2px 8px 2px 16px', fontSize:'12px', whiteSpace:'nowrap', verticalAlign:'middle'}}>{rule.description}</TableCell>
                                                        )}
                                                        {octetIdx === 0 && (
                                                            <TableCell rowSpan={rule.octets.length} sx={{padding:'2px 8px 2px 16px', fontSize: '12px', whiteSpace:'nowrap', verticalAlign:'middle' }}>
                                                                <div 
                                                                    style={{
                                                                        backgroundColor: rule.result === "에러" ? '#CE0000' : '#00C853',
                                                                        color: '#FFFFFF', // 텍스트 색상
                                                                        padding: '1px 0px', // 내부 여백 추가
                                                                        whiteSpace:'nowrap'
                                                                    }}
                                                                >
                                                                    {rule.result}
                                                                </div>
                                                            </TableCell>
                                                        )}
                                                    </TableRow>
                                                ))
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={11} style={{ textAlign: 'left', padding:'4px 10px', borderBottom:'none' }}>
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
                            {excelAddressRule.length > 0 && (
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
                                rowsPerPageOptions={[20, 50, 100, { label: 'All', value: -1 }]}
                                component="div"
                                count={excelAddressRule.length}
                                rowsPerPage={rowsPerPageAddressRule}
                                page={addressRulePage}
                                onPageChange={handleChangePageAddressRule}
                                onRowsPerPageChange={handleChangeRowsPerPageAddressRule}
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
                        </TabPanel>
                    </Box>
                </DialogContent>
                <Divider />
                <DialogActions sx={{
                    display: 'flex',            // Flexbox 사용
                    justifyContent: 'center',   // 가로 가운데 정렬
                    alignItems: 'center',        // 세로 가운데 정렬
                    padding: '10px !important',        // 내부 padding
                    paddingTop: '10px !important',        // 내부 padding
                    gap: '8px',                // 버튼 간격
                }}>
                    <Button 
                        onClick={handleViewClose} 
                        color="secondary" 
                        variant="contained" 
                        sx={{
                            color:'inherit', backgroundColor:'#FFFFFF', 
                            '&:hover': { backgroundColor: '#E8E8E8'}
                        }}>
                        취소
                    </Button>

                    <Button
                        onClick={handleImportSubmit}
                        color="primary"
                        variant="contained"
                        disabled={!uploadComplete}
                        sx={{
                            backgroundColor:'#171C61', 
                            '&:hover': { backgroundColor: '#383C77'}
                        }}
                    >
                        명령리스트 생성
                    </Button>
                </DialogActions>
            </Dialog>

            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
            <EditCopyAddressRule 
                show={ModalCopyRule} 
                onHide={() => setModalCopyRule(false)} 
                SelectedAddressRule={selectedRule} 
                onRefresh={getAllAddressRule}
            />
        </div>
    )
}

export default SystemSettingAddressConvertRule;