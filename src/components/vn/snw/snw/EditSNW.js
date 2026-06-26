import React, { useEffect } from 'react';
import { useState } from 'react';
import Switch from '@mui/material/Switch';
import { styled, Modal, Box, Typography, Button, Card, CardContent, alpha, TextField, FormControl, InputLabel, Input, Divider } from '@mui/material';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, Toolbar, IconButton, TableSortLabel } from '@mui/material';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { useMemo } from 'react';
import Checkbox from '@mui/material/Checkbox';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import WarningIcon from '@mui/icons-material/Warning';
import EditSNWSNWG from './EditSNWSNWG';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import * as CvtSnw from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkCmd';
import * as CvtSnwg from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkGroupCmd';
import * as SelOpt from '../../../../commons/SelectOption';
import * as Chk from '../../../../commons/CheckValue';
import * as CstDef from '../../../../commons/CstDef';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../../cards/SesstionError';
import NewEditSNWG from '../snwg/NewEditSNWG';


const IP_REGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\/([0-9]|[12][0-9]|3[0-2])$/;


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
        id: 'name',
        label: '이름',
        numeric: false,
        disablePadding: true,
    }
];

function EnhancedTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell padding="checkbox"
                    sx={{backgroundColor:'#F5F5F5'}}
                >
                    <Checkbox
                        color="primary"
                        indeterminate={numSelected > 0 && numSelected < rowCount}
                        checked={rowCount > 0 && numSelected === rowCount}
                        onChange={onSelectAllClick}
                        inputProps={{
                            'aria-label': 'select all desserts',
                        }}
                        sx={{
                            '&.Mui-checked': {
                                color: '#171C61', // 원하는 색상
                            },
                            '&.MuiCheckbox-indeterminate': {
                                color: '#171C61', // indeterminate 상태의 색상
                            }
                        }}
                    />
                </TableCell>
                {headCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{backgroundColor:'#F5F5F5'}}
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

const CustomToolbar = styled(Toolbar)({
    width: '30%',
    height: '30px',
    minHeight: '30px',
    '@media (min-width: 600px)': {
        minHeight: '30px',
    }
});


function EnhancedTableToolbar(props) {
    const { numSelected } = props;
  
    return (
        <CustomToolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important', // min-height를 30px로 설정
                padding: '0px', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
            }}
        >
        {numSelected > 0 ? (
        <Typography
            sx={{ 
                flex: '1 1 100%',
                padding: '0px', margin: '0px',
                fontSize: '13px',
            }}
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
        </CustomToolbar>
    );
}
  
EnhancedTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

// TextField 스타일 오버라이드
const CustomTextField = styled(TextField)({
    '& .MuiFilledInput-root': {
      '&:before': {
        borderBottom: 'none',
      },
    },
});

const EditSNW = ({show, onHide, onRefresh, EditStatus, SelectedSNWData, EditSNWGStatus, defaultSNWG, onAddSNW }) => {
    const [SNWData, setSNWData] = useState(SelectedSNWData);
    const [SNWGroupData, setSNWGroupData] = useState([]);
    const [SNWName, setSNWName] = useState("");
    const [SNWType, setSNWType] = useState(1);
    const [SNWValue, setSNWValue] = useState('10.0.0.0/24');
    const [SNWIDF, setSNWIDF] = useState(2);
    const [SNWGrp, setSNWGrp] = useState(2);
    const [SNWGrpName, setSNWGrpName] = useState("");
    const [SNWDesc, setSNWDesc] = useState("");
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값
    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [filteredRows, setFilteredRows] = useState([]);
    const [showSecondModal, setShowSecondModal] = useState(false);
    const [ModalEditSNWG, setModalEditSNWG] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [passNm, setPassNm] = useState(true);
    const [passIP, setPassIP] = useState(true);
    const [passGrNm, setPassGrNm] = useState(true);

    const [helperTextName, setHelperTextName] = useState("이름 입력");
    const [helperTextNameColor, setHelperTextNameColor] = useState("#757575");

    const [helperTextValue, setHelperTextValue] = useState("입력: xxx.xxx.xxx.xxx/xx");
    const [helperTextValueColor, setHelperTextValueColor] = useState("#757575");

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const buttonBgColor = '#3F51B5'
    const buttonHoverBgColor = '#5A6ABE'

    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const DarkBlueSwitch = styled(Switch)(({ theme }) => ({
        '& .MuiSwitch-switchBase.Mui-checked': {
          color: '#FDB03E',
          '&:hover': {
            backgroundColor: alpha('#FDB03E', theme.palette.action.hoverOpacity),
          },
        },
        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
          backgroundColor: '#FDB03E',
        },
    }));

    const handleIDFSwitchChange = (event) => {
        // 스위치의 상태에 따라 SNWIDF 값을 1 또는 2로 설정
        setSNWIDF(event.target.checked ? 1 : 2);
    };

    const getPrefix = (value) => {
        const parts = value.split('/');
        return parts.length > 1 ? parseInt(parts[1], 10) : null;
    };

    const prefix = getPrefix(SNWValue);


    const clearForm = () => {
        setSNWName("");
        setSNWType(1);
        setSNWValue('10.0.0.0/24');
        setSNWIDF(2);
        setSNWGrp(2);
        setSNWGrpName("");
        setSNWDesc("");
        setPassNm(true);
        setPassIP(true);
        setHelperTextName("이름 입력");
        setHelperTextNameColor("#757575");
        setHelperTextValue("입력: xxx.xxx.xxx.xxx/xx");
        setHelperTextValueColor("#757575");
        setSelected([]);
        setOrder('asc');
        setOrderBy('');
        setPage(0);
        setRowsPerPage(10);
        setSearchValue('');
        setDebouncedSearchValue('');
    }

    useEffect(() => {
        if (EditStatus === true && SelectedSNWData) {
            setSNWName(SelectedSNWData.name);
            setSNWType(SelectedSNWData.type);
            setSNWValue(SelectedSNWData.value);
            setSNWIDF(SelectedSNWData.idf);
            setSNWDesc(SelectedSNWData.desc);
            setPassNm(true);
            setPassIP(true);
        } else if (EditStatus === false) {
            clearForm();
            getSNWnew();
            getSnwgData();
        }
    }, [EditStatus, SelectedSNWData]);

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'SNWName') {
            setSNWName(value);
        } else if (id === 'SNWValue') {
            setSNWValue(value);
        } else if (id === 'SNWDesc') {
            setSNWDesc(value);
        } else if (id === 'SNWGrpName') {
            setSNWGrpName(value);
        } else if (id === 'searchValue') {
            setSearchValue(value);
        }
    };

    useEffect(() => {
        if (SNWName && SNWName.length > 0) {
            setHelperTextName("이름 입력");
            setHelperTextNameColor("#757575");
            setPassNm(true);
        } else {
            setHelperTextName("이름값을 입력하세요.");
            setHelperTextNameColor("#CE0000");
            setPassNm(false);
        }
    }, [SNWName]);

    useEffect(() => {
        if (SNWGrp === 1) {
            setSNWGrpName(`SNWG_${SNWName}`);  // SNWGrp이 1일 때 SNWGrpName 설정
        }
    }, [SNWGrp, SNWName]);  // SNWGrp 및 SNWName 변화에 의존

    useEffect(() => {
        if (SNWGrp === 2) {
            setPassGrNm(true); // SNWGrp가 2일 때 항상 true
        } else if (SNWGrp === 1) {
            // SNWGrp가 1일 때 SNWGrpName의 길이에 따라 결정

            if (SNWGrpName.length > 0) {
                setPassGrNm(true);
            } else {
                setPassGrNm(false);
            }
        }
    }, [SNWGrp, SNWGrpName, SNWName]); // SNWGrp와 SNWGrpName의 변화에 따라 실행

    useEffect(() => {
        if (!SNWValue) {
            setHelperTextValue("IP를 입력해야 합니다.");
            setHelperTextValueColor("#CE0000");
            setPassIP(false);
        } else if (!IP_REGEX.test(SNWValue)) {
            if (/^[^0-9]/.test(SNWValue)) {
                // 입력값의 첫 문자가 숫자가 아닌 경우
                setHelperTextValue("IP의 시작은 숫자만 입력 할 수 있습니다.");
                setHelperTextValueColor("#CE0000");
                setPassIP(false);
            } else if (/[.\/]$/.test(SNWValue)) {
                // 입력값의 마지막이 숫자가 아닌 '.', '/'인 경우
                setHelperTextValue("IP의 끝은 숫자만 입력 할 수 있습니다.");
                setHelperTextValueColor("#CE0000");
                setPassIP(false);
            } else if (/[^0-9.\/]/.test(SNWValue)) {
                // 입력값에 '숫자', '.', '/'를 제외한 다른 문자가 있는 경우
                setHelperTextValue("숫자, '.', '/'만 입력 할 수 있습니다.");
                setHelperTextValueColor("#CE0000");
                setPassIP(false);
            } else if (SNWValue.includes('/') && parseInt(SNWValue.split('/')[1]) > 32) {
                setHelperTextValue("prefix가 32보다 큽니다.");
                setHelperTextValueColor("#CE0000");
                setPassIP(false);
            } else {
                setHelperTextValue("형식(IP/Prefix)이 맞지 않습니다.");
                setHelperTextValueColor("#CE0000");
                setPassIP(false);
            }
        } else {
            setHelperTextValue("입력: xxx.xxx.xxx.xxx/xx");
            setHelperTextValueColor("#757575");
            setPassIP(true);
        }
    }, [SNWValue]);
    
    const handleButtonEditSNWG = () => {
        setShowSecondModal(true);
    };

    const handleButtonNEWSNWG = () => {
        setModalEditSNWG(true);
    };
    
    const handleIPChange = (event) => {
        setSNWType(event.target.value);
    };

    const handleCancleButton = () => {
        clearForm();

        onHide();

        if (onRefresh) {
            onRefresh();
        }
    }

    const handleUpdate = (updatedRows) => {
        setSNWGroupData(prevRows => [...prevRows, ...updatedRows]);
    };

    const removeSelectedRows = () => {
        setSNWGroupData((prevRows) => {
            const updatedRows = prevRows.filter((row) => !selected.includes(row.id));
    
            // 페이지 범위가 초과하지 않도록 설정
            const maxPage = Math.max(0, Math.floor((updatedRows.length - 1) / rowsPerPage));
            if (page > maxPage) {
                setPage(maxPage); // 현재 페이지를 유효한 범위로 설정
            }
    
            return updatedRows;
        });
        setPage(0); // 선택된 행 삭제 후 페이지를 첫 페이지로 설정
        setSelected([]);
    };

    const handleAddNewSNWGList = (newSnwg) => {
        setSNWGroupData(prev => [...prev, newSnwg]);
        setModalEditSNWG(false);
    }

    //테이블 관련 함수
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
  
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };
    
    const isSelected = (id) => selected.indexOf(id) !== -1;
    
    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ? SNWGroupData.filter(row => {

                  return (
                      row.name.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                  );
            })
            : SNWGroupData;
    
        setFilteredRows(result);

        return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
            .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [SNWGroupData, order, orderBy, page, rowsPerPage, debouncedSearchValue]);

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

    const getSNWnew = async () => {
        let cmd = CvtSnw.getSnwShowNewToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setSNWName('SNW-' + ret.data);
        }
    };

    const getSnwgData = async () => {
        if (defaultSNWG) {
            console.log("Default SNWG Data: ", defaultSNWG);
            setSNWGroupData([defaultSNWG]);
        } else {
            getDefSNWGroup();
        }
    }

    const getDefSNWGroup = async () => {
        let cmd = CvtSnwg.getSnwgShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if(EditSNWGStatus === "Hide"){
                setSNWGroupData([]);
            } else {
                setSNWGroupData(ret.data);
            }
        }
    }

    const buildSendData = () => {
        let sendData = {}

        if (EditStatus === true) {
            const snwId = SelectedSNWData.id;

            sendData = {
                id: snwId,
                name: SNWName,
                type: SNWType,
                value: SNWValue,
                idf: SNWIDF,
                desc: SNWDesc,
            };
        } else {
            sendData = {
                id: null,
                name: SNWName,
                type: SNWType,
                value: SNWValue,
                idf: SNWIDF,
                desc: SNWDesc,
            }
        }

        return sendData;
    }
    
    // 버튼 클릭 핸들러
    const handleButtonNEWSNW = async () => {

        const sendData = buildSendData();

        let cmdList = [];

        let cmd = {};

        cmd = CvtSnw.getSnwCreateToBulkCmd(sendData)
        cmdList.push(cmd);


        if(EditSNWGStatus !== "Hide"){
            for (let snwg of filteredRows) {
                cmd = CvtSnwg.getSnwgMapSnwToBulkCmd(snwg.name, snwg.id, sendData.name, null)
                cmdList.push(cmd);
            }
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
        
    };
    
    // useEffect에서 filteredRows 상태가 변경될 때마다 로그를 출력합니다.
    useEffect(() => {
        if (show && filteredRows.length > 0) {
            console.log("SNWGroupData: ", filteredRows);
        }
    }, [show, filteredRows]);
    

    const handleButtonEditSNW = async () => {
        const sendData = buildSendData();

        let cmdList = [];

        let cmd = {};

        cmd = CvtSnw.getSnwModifyToBulkCmd(sendData)
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const refreshSNW = async (result, createdIds) => {
        let cmd = CvtSnw.getSnwShowToBulkCmd(createdIds[0].id);
        let ret = await applyCmd(cmd);

        // if (ret.result != CstDef.BULK_PROC_SUCCESS) {
        //     setErrorMessage(ret.msg);
        //     setErrorModal(true);
        //     return;
        // }

        if (ret.data) {
            const newSNW = ret.data;
            onAddSNW(newSNW);
        }
    }

    const cmdListClose = async (result, createdIds) => {
        if (EditStatus !== true && onAddSNW) {
            refreshSNW(result, createdIds); // SNW 목록 새로고침
        }
        setModalBulkCmd(false);
        setCmdData([]);
        clearForm();
        onHide();
        if (onRefresh) onRefresh();
    }

    useEffect(() => {
        if(show && EditStatus === false){
            getSnwgData();
            getSNWnew();
        }
    }, [show, EditStatus]);

    useEffect(() => {
        // prefix 값이 30보다 클 경우 SNWIDF를 해제 상태(2)로 설정
        if (prefix > 30) {
            setSNWIDF(2);
        }
    }, [prefix]); // prefix 값이 변경될 때마다 이 효과가 실행됨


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
                    if (ModalBulkCmd || errorModal || showSecondModal || ModalEditSNWG) return;
                    if (EditStatus === true) {
                        if (passNm && passIP) {
                            e.preventDefault();
                            handleButtonEditSNW();
                        }
                    } else {
                        if (passNm && passIP && passGrNm) {
                            e.preventDefault();
                            handleButtonNEWSNW();
                        }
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
                                EditStatus === true ? "서비스 네트워크(SNW) 수정" : "서비스 네트워크(SNW) 생성"
                            }
                        </div>
                    </div>
                    <div style={{ padding: '20px 10px', overflowY: 'auto' }}>
                            <CardContent style={{padding:'0px'}}>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'15px', padding:'10px'}}>
                                    <div style={{width:'180px', height:'15px', paddingBottom:'25px', fontSize:'14px'}}>이름</div>
                                    <TextField
                                        autoComplete='off'
                                        id='SNWName'
                                        variant="standard"
                                        style={{width:'100%'}}
                                        value={SNWName}
                                        onChange={handleChange}
                                        helperText={helperTextName}
                                        FormHelperTextProps={{ style: { color: helperTextNameColor, fontSize: '11px' } }}
                                        sx={{
                                            '& .MuiInputBase-root': {
                                                fontSize: '14px',
                                            },
                                            '& .MuiInputBase-input': {
                                                padding: '8px 0',
                                                fontSize: '14px',
                                            },
                                            '& .MuiInput-underline:before': {
                                                borderBottom: '1px solid #bdbdbd',
                                            },
                                            '& .MuiInput-underline:after': {
                                                borderBottom: '2px solid #171C61',
                                            },
                                            '& .MuiInput-underline.Mui-disabled:before': {
                                                borderBottom: '1px dashed #bdbdbd',
                                                borderBottomStyle: 'dashed',
                                            }
                                        }}
                                    />
                                </Typography>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                    <div style={{width:'180px', height:'15px', paddingBottom:'25px', fontSize:'14px'}}>타입</div>
                                    <div style={{width:'100%'}}>
                                        <TextField
                                            id="SNWType"
                                            select
                                            variant="standard"
                                            value={SNWType}
                                            style={{width:'100%'}}
                                            onChange={handleIPChange}
                                            helperText="IP/Prefix만 설정 가능"
                                            FormHelperTextProps={{ style: { color: '#757575', fontSize: '11px' } }}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize: '14px',
                                                },
                                                '& .MuiInputBase-input': {
                                                    padding: '8px 0px',
                                                    fontSize: '14px',
                                                },
                                                '& .MuiInput-underline:before': {
                                                    borderBottom: '1px dashed #bdbdbd',
                                                },
                                                '& .MuiInput-underline:after': {
                                                    borderBottom: '2px solid #171C61',
                                                },
                                                '& .MuiInput-underline.Mui-disabled:before': {
                                                    borderBottom: '1px dashed #bdbdbd',
                                                    borderBottomStyle: 'dashed',
                                                }
                                            }}
                                            InputProps={{
                                                readOnly: true,
                                            }}
                                            SelectProps={{
                                                readOnly: true,
                                            }}
                                        >
                                            {SelOpt.SelectSnwTypeOption.map((option) => (
                                                <MenuItem sx={{fontSize:'14px'}} key={option.value} value={option.value}>
                                                    {option.label}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                        <TextField
                                            autoComplete='off'
                                            id='SNWValue'
                                            variant="standard"
                                            style={{width:'100%'}}
                                            value={SNWValue}
                                            onChange={handleChange}
                                            helperText={helperTextValue}
                                            FormHelperTextProps={{ style: { color: helperTextValueColor, fontSize: '11px' } }}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize: '14px',
                                                },
                                                '& .MuiInputBase-input': {
                                                    padding: '8px 0',
                                                    fontSize: '14px',
                                                },
                                                '& .MuiInput-underline:before': {
                                                    borderBottom: '1px solid #bdbdbd',
                                                },
                                                '& .MuiInput-underline:after': {
                                                    borderBottom: '2px solid #171C61',
                                                },
                                                '& .MuiInput-underline.Mui-disabled:before': {
                                                    borderBottom: '1px dashed #bdbdbd',
                                                    borderBottomStyle: 'dashed',
                                                }
                                            }}
                                        />
                                    </div>
                                </Typography>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                    <div style={{width:'180px', height:'15px', paddingBottom:'30px', fontSize:'14px'}}>Inter Device Forwarding</div>
                                    <div style={{width:'100%', display:'flex', justifyContent:'left', alignItems:'center', }}>
                                        <DarkBlueSwitch 
                                            size="medium"
                                            checked={SNWIDF === 1}
                                            onChange={handleIDFSwitchChange}
                                            disabled={prefix === 31 || prefix === 32}
                                        />
                                        {
                                        prefix === 31 || prefix === 32 ? (
                                            <div style={{color:'#F77268'}}>Prefix 30bit까지만 적용 가능</div>
                                        ) : (null)
                                        }
                                    </div>
                                </Typography>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'15px', padding:'10px'}}>
                                    <div style={{width:'180px', height:'15px', paddingBottom:'25px', fontSize:'14px'}}>설명</div>
                                    <TextField
                                        autoComplete='off'
                                        id='SNWDesc'
                                        variant="standard"
                                        style={{ width: '100%' }}
                                        value={SNWDesc}
                                        onChange={handleChange}
                                        helperText="설명 입력"
                                        FormHelperTextProps={{ style: { color: '#757575', fontSize: '11px' } }}
                                        inputProps={{
                                            maxLength: 255,
                                        }}
                                        sx={{
                                            '& .MuiInputBase-root': {
                                                fontSize: '14px',
                                            },
                                            '& .MuiInputBase-input': {
                                                padding: '8px 0',
                                                fontSize: '14px',
                                            },
                                            '& .MuiInput-underline:before': {
                                                borderBottom: '1px solid #bdbdbd',
                                            },
                                            '& .MuiInput-underline:after': {
                                                borderBottom: '2px solid #171C61',
                                            },
                                            '& .MuiInput-underline.Mui-disabled:before': {
                                                borderBottom: '1px dashed #bdbdbd',
                                                borderBottomStyle: 'dashed',
                                            }
                                        }}
                                    />
                                </Typography>
                                <>
                                    {
                                        (EditStatus === true || EditSNWGStatus==='Hide') ? null : (
                                            <Typography component='div' style={{fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                                <div style={{minWidth:'160px',paddingBottom:'5px', fontSize:'14px'}}>서비스 네트워크(SNW) 그룹</div>
                                                <FormControl sx={{ width: '510px', minHeight:'50px'}}>
                                                    <TableContainer component={Paper} sx={{
                                                        background: '#F5F5F5',
                                                        width: 'auto',
                                                    }}>
                                                        <Card style={{
                                                            backgroundColor: '#F5F5F5',
                                                        }}>
                                                            <div style={{padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center'}}> 
                                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                                                    <Button 
                                                                        variant="contained"
                                                                        sx={{
                                                                            marginLeft:'0px',
                                                                            marginRight:'5px',
                                                                            background: buttonBgColor,
                                                                            '&:hover': { backgroundColor: buttonHoverBgColor },
                                                                            // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                                                                            opacity: 1,
                                                                            cursor:"pointer",
                                                                            padding:'4px 8px', 
                                                                            fontSize:'13px',
                                                                            minWidth:'40px',
                                                                            height:'28px',
                                                                        }}
                                                                        onClick={handleButtonEditSNWG} // 클릭 이벤트에 핸들러 연결
                                                                    >
                                                                        Add
                                                                    </Button>
                                                                    <EditSNWSNWG 
                                                                        show={showSecondModal}
                                                                        onHide={() => setShowSecondModal(false)}
                                                                        SNWGroupData={SNWGroupData}
                                                                        onUpdate={handleUpdate}
                                                                    />
                                                                    <Button
                                                                        variant="contained"
                                                                        sx={{
                                                                            marginLeft:'0px',
                                                                            marginRight:'5px',
                                                                            background: buttonBgColor,
                                                                            '&:hover': { backgroundColor: buttonHoverBgColor },
                                                                            // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                                                                            opacity: 1,
                                                                            cursor: "pointer",
                                                                            padding:'4px 8px', 
                                                                            fontSize:'13px',
                                                                            minWidth:'40px',
                                                                            height:'28px',
                                                                        }}
                                                                        disabled={selected.length === 0}
                                                                        onClick={removeSelectedRows}
                                                                    >
                                                                        REMOVE
                                                                    </Button>
                                                                    <Button 
                                                                        variant="contained"
                                                                        sx={{
                                                                            marginLeft:'0px',
                                                                            marginRight:'5px',
                                                                            background: buttonBgColor,
                                                                            '&:hover': { backgroundColor: buttonHoverBgColor },
                                                                            // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                                                                            opacity: 1,
                                                                            cursor:"pointer",
                                                                            padding:'4px 8px', 
                                                                            fontSize:'13px',
                                                                            minWidth:'40px',
                                                                            height:'28px',
                                                                        }}
                                                                        onClick={handleButtonNEWSNWG} // 클릭 이벤트에 핸들러 연결
                                                                    >
                                                                       NEW
                                                                    </Button>
                                                                    <NewEditSNWG
                                                                        show={ModalEditSNWG} 
                                                                        onHide={() => setModalEditSNWG(false)} 
                                                                        EditStatus={false}
                                                                        vnName={SNWName}
                                                                        onAddSNWG={handleAddNewSNWGList} // 상태 업데이트 함수 전달
                                                                    />
                                                                </div>
                                                                {/* 오른쪽 섹션: 검색 필드 */}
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
                                                                        onChange={handleChange}
                                                                        endAdornment={
                                                                            <InputAdornment position="end">
                                                                                <IconButton>
                                                                                    <SearchIcon sx={{padding:'0px'}}/>
                                                                                </IconButton>
                                                                            </InputAdornment>
                                                                        }
                                                                        sx={{
                                                                            height: '29px',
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
                                                            <div style={{
                                                                maxHeight: 320, // 10개 row 높이에 맞게 조정 (예: 10 * 32px)
                                                            overflowY: 'auto'}}>
                                                                <Table stickyHeader aria-label="sticky table" size="small" >
                                                                    <EnhancedTableHead
                                                                        numSelected={selected.length}
                                                                        order={order}
                                                                        orderBy={orderBy}
                                                                        onSelectAllClick={handleSelectAllClick}
                                                                        onRequestSort={handleRequestSort}
                                                                        rowCount={visibleRows.length}
                                                                        sx={{color:'#eeeeee'}}
                                                                    />
                                                                    <TableBody>        
                                                                    {visibleRows && visibleRows.length > 0 ? (
                                                                        visibleRows.map((row, index) => {
                                                                            const isItemSelected = isSelected(row.id);
                                                                            const labelId = `enhanced-table-checkbox-${index}`;

                                                                        return (
                                                                        <TableRow
                                                                            hover
                                                                            onClick={(event) => handleClick(event, row.id)}
                                                                            role="checkbox"
                                                                            aria-checked={isItemSelected}
                                                                            tabIndex={-1}
                                                                            key={row.id} 
                                                                            selected={isItemSelected}
                                                                        >
                                                                            <TableCell padding="checkbox">
                                                                                <Checkbox
                                                                                color="primary"
                                                                                checked={isItemSelected}
                                                                                inputProps={{
                                                                                    'aria-labelledby': labelId,
                                                                                }}
                                                                                sx={{
                                                                                    '&.Mui-checked': {
                                                                                        color: '#171C61', // 원하는 색상
                                                                                    },
                                                                                }}
                                                                                />
                                                                            </TableCell>
                                                                            <TableCell sx={{ maxHeight: '40px', maxWidth:'550px', padding:'4px 0px', color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#999BA4" }}>
                                                                            {
                                                                                Chk.ChkIsEnable(row.enable) ? (
                                                                                    <div style={{maxWidth:'500px'}}>
                                                                                        {row.name}
                                                                                    </div>
                                                                                ) : (
                                                                                    <div style={{maxWidth:'500px'}}>
                                                                                        <IconButton sx={{ padding: '0px' }}>
                                                                                            <LinkOffIcon sx={{ maxHeight: '40px', color: Chk.ChkIsEnable(row.enable) ? "#212121" : "#808080" }} />
                                                                                        </IconButton>
                                                                                        {row.name}
                                                                                    </div>
                                                                                )
                                                                            }
                                                                            </TableCell>
                                                                        </TableRow>
                                                                        );
                                                                    })
                                                                    ) : (
                                                                        <TableRow>
                                                                            <TableCell colSpan={6} style={{ textAlign: 'left' }}>
                                                                                <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                                                </div>
                                                                            </TableCell>
                                                                        </TableRow>
                                                                    )}
                                                                </TableBody>
                                                                </Table>
                                                            </div>
                                                            <div style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                                                                <EnhancedTableToolbar 
                                                                    numSelected={selected.length} 
                                                                />
                                                                <TablePagination
                                                                    sx={{
                                                                        width: 'auto',
                                                                        '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                                            minHeight: '40px',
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
                                                                    rowsPerPageOptions={[10, 20, 50, 100, { label: 'All', value: -1 }]}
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
                                                        </Card>
                                                    </TableContainer>
                                                </FormControl>
                                            </Typography>
                                        )
                                    }
                                </>
                            </CardContent>
                    </div>
                    <Divider/>
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                            {
                                EditStatus === true ? (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonEditSNW}
                                        disabled={!(passNm && passIP)}
                                        sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                ) : (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonNEWSNW}
                                        disabled={!(passNm && passIP && passGrNm)}
                                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                )
                            }
                            <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                            
                            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
                        </div>
                </div>
            </Box>
        </Modal>
    );
};

export default EditSNW;