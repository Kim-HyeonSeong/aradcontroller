import React from 'react';
import { styled, Modal, Box, Typography, Button, Card, CardContent, TextField, FormControl, Chip, InputLabel, Input, Divider } from '@mui/material';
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
import { useState } from 'react';
import { useEffect } from 'react';
import { getAllowSetting } from '../../../../service/Service';
import AddEditVN from './AddEditVN';
import EditVR from '../vn/EditVR';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import * as SelOpt from '../../../../commons/SelectOption';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import * as CvtIvnfg from '../../../bulk_cmd/convert/ivnf/ConvertInterVnfPeerGroupCmd';
import * as CvtSgw from '../../../bulk_cmd/convert/sgw/ConvertSgwCmd';
import * as CstDef from '../../../../commons/CstDef';
import SesstionError from '../../../cards/SesstionError';
import * as Chk from '../../../../commons/CheckValue';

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
                    fontSize: '14px',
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


const EditIVNFG = ({show, onHide, onRefresh, editStatus, selectedIVNFGData}) => {
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값
    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [rows, setRows] = useState([]);
    const [filteredRows, setFilteredRows] = useState([]);
    
    const [SGWData, setSGWData] = useState([]);
    const [SGWValue, setSGWValue] = useState('');
    const [IVNFGName, setIVNFGName] = useState('VNF-PGr-xxx');
    const [IVNFGDesc, setIVNFGDesc] = useState('');
    const [IVNFGType, setIVNFGType] = useState(1);

    const [ModalEditVN, setModalEditVN] = useState(false);
    const [showSecondModal, setShowSecondModal] = useState(false);

    const [passNm, setPassNm] = useState(false);
    const [passSGW, setPassSGW] = useState(false);

    const [userPerm, setUserPerm] = useState(false);

    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const clearForm = () => {
        setIVNFGDesc('');
        setIVNFGType(1);
        setSGWValue('');

        setPassNm(false);
        setPassSGW(false);
    }

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
      }, []);

    useEffect(() => {
        if (editStatus && selectedIVNFGData) {
            setIVNFGName(selectedIVNFGData.name);
            setIVNFGDesc(selectedIVNFGData.desc);
            setIVNFGType(selectedIVNFGData.type);
            const sgwId = selectedIVNFGData.sgw_id ? Number(selectedIVNFGData.sgw_id) : '';
            setSGWValue(sgwId); // 문자열을 숫자로 변환하여 설정
            setRows(selectedIVNFGData.vr_list);
            setPassNm(true);
            setPassSGW(true);
        }
    }, [editStatus, selectedIVNFGData]);

    const handleCancleButton = () => {
        clearForm();
        setSelected([]);
        setRows([]);
  
        onHide();

        if (onRefresh) {
            onRefresh();
        }
    }

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'name') {
            setIVNFGName(value);
            if (value) {
                setPassNm(true);
            } else {
                setPassNm(false);
            }
        } else if (id === 'desc') {
            setIVNFGDesc(value);
        } else if (id ==='searchValue') {
            setSearchValue(value);
        }
    };

    const handleSGWChange = (event) => {
        setSGWValue(event.target.value);

        setRows([]);
        
        if (event.target.value) {
            setPassSGW(true);
        } else {
            setPassSGW(false);
        }
    };

    const handleTypeChange = (event) => {
        setIVNFGType(event.target.value);
    };

    const handleUpdate = (updatedRows) => {
        setRows(prevRows => [...prevRows, ...updatedRows]);
    };

    const removeSelectedRows = () => {
        setRows(prevRows => prevRows.filter(row => !selected.includes(row.id)));
        setSelected([]);
        setPage(0);
    };

    const handleButtonEditVN = () => {
        setShowSecondModal(true);
    };

    const handleButtonNEWVN = () => {
        setModalEditVN(true);
    };

    const handleAddNewVRList = (newVr) => {
        setRows(prev => [...prev, newVr]);
        setModalEditVN(false);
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
            ? rows.filter(row => {
                return (
                    row.name.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                );
            })
            : rows;
    
        setFilteredRows(result);

        return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
            .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [rows, order, orderBy, page, rowsPerPage, debouncedSearchValue]);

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

    const getNEWIVNFG = async () => {
        let cmd = CvtIvnfg.getIvnfgShowNewToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setIVNFGName("VNF-PGr-"+ret.data);
            setPassNm(true);
        }
    };

    const getSGWData = async () => {
        let cmd = CvtSgw.getSgwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }

        if (ret.data) {
            const newSGWData = ret.data.map(item => ({
                label: item.gtw.gtw_nm,
                value: item.gtw.gtw_id,
                disable: item.gtw.enable !== 1,
                enable: item.gtw.enable,
            }));
            setSGWData(newSGWData);
            return newSGWData;
        }
        return [];
    };

    const getDefaultSGWData = async (sgwList = []) => {
        let cmd = CvtSgw.getSgwShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        console.log("Default SGW Data:", ret.data);

        // 정상 응답이고 유효한 default SGW가 있으면 그걸 사용
        if (ret.result === CstDef.BULK_PROC_SUCCESS && ret.data) {
            const defaultSGW = ret.data;
            if (defaultSGW && defaultSGW.gtw_id && defaultSGW.enable === 1) {
                setSGWValue(Number(defaultSGW.gtw_id));
                setPassSGW(true);
                return;
            }
        }

        // 폴백: sgwList에서 enable === 1인 첫 번째 항목 사용
        const firstEnabled = sgwList.find(item => item.enable === 1);
        if (firstEnabled) {
            setSGWValue(Number(firstEnabled.value));
            setPassSGW(true);
        }
    };

    const buildSendData = (status) => {
        let sendData = {}

        if (status) {
            sendData = {
                ivrf_group: {
                    id : selectedIVNFGData.id,
                    name: IVNFGName,
                    desc: IVNFGDesc,
                    type: IVNFGType,
                },
                gtw:{
                    id : String(SGWValue),
                },
                vr_list: visibleRows.map(row => ({
                    id: Number(row.id),
                    name: row.name
                })),
            };
        } else {
            sendData = {
                ivrf_group: {
                    id : '',
                    name: IVNFGName,
                    desc: IVNFGDesc,
                    type: IVNFGType,
                },
                gtw:{
                    id : String(SGWValue),
                },
                vr_list: visibleRows.map(row => ({
                    id: Number(row.id),
                    name: row.name,
                })),
            };
        }

        return sendData;
    }

    const handleButtonNEWIVNFG = async () => {
        const sendData = buildSendData(editStatus);

        let cmdList = [];

        let cmd = {};

        cmd = CvtIvnfg.getIvnfgCreateToBulkCmd(sendData)
        cmdList.push(cmd);

        setModalBulkCmd(true);
        setCmdData(cmdList);
    };

    const handleButtonEditIVNFG = async () => {
        const sendData = buildSendData(editStatus);

        let cmdList = [];

        let cmd = {};

        cmd = CvtIvnfg.getIvnfgModifyToBulkCmd(sendData)
        cmdList.push(cmd);

        setModalBulkCmd(true);
        setCmdData(cmdList);
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        setSelected([]);
        setRows([]);
        onHide();
        onRefresh();
    }
                           
    useEffect(() => {
        if (show) {
            const fetchData = async () => {
                const sgwList = await getSGWData();
                if (!editStatus) {
                    getNEWIVNFG();
                    getDefaultSGWData(sgwList);
                }
            };
            fetchData();
        }
    }, [show, editStatus]);


    const validSGWValue = SGWData.some(option => option.value === SGWValue) ? SGWValue : '';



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
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (!userPerm) return;
                    if (!(passNm && passSGW)) return;
                    e.preventDefault();
                    if (editStatus === true) {
                        handleButtonEditIVNFG();
                    } else {
                        handleButtonNEWIVNFG();
                    }
                }}
                tabIndex={-1}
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
                                userPerm === false ? "INTER-VNF Peer 그룹 정보" :
                                editStatus === true ? "INTER-VNF Peer 그룹 수정" : "INTER-VNF Peer 그룹 생성"
                            }
                        </div>
                    </div>
                    <div style={{ padding: 10, width: 530, overflowY: 'auto' }}>
                        <CardContent sx={{padding:'8px 0px !important'}}>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', padding:'0px 10px'}}>
                                <div style={{width:'140px', height:'15px', padding:'5px 0px 30px 0px', fontSize:'14px'}}>이름</div>
                                <TextField
                                    id='name'
                                    autoComplete="off"
                                    variant="standard"
                                    style={{width:'100%'}}
                                    value={IVNFGName}
                                    disabled={userPerm === false}
                                    onChange={handleChange}
                                    helperText="이름 입력"
                                    FormHelperTextProps={{ style: { color: '#757575', fontSize:'11px' } }}
                                    InputProps={{
                                        sx: {
                                            fontSize: '14px',
                                            '& .MuiInput-input': { // ← 변경
                                                padding: '8px 0px',
                                                color: 'rgba(0, 0, 0, 0.87)',
                                            },
                                            '&.Mui-disabled .MuiInput-input': {
                                                color: 'rgba(0, 0, 0, 0.87)',
                                                WebkitTextFillColor: 'rgba(0, 0, 0, 0.87)',
                                            },
                                        },
                                    }}
                                    sx={{
                                        // 언더라인 스타일
                                        '& .MuiInput-underline:before': {
                                            borderBottom: userPerm ? '1px solid #bdbdbd' : '1px dashed #bdbdbd',
                                        },
                                        '& .MuiInput-underline:after': {
                                            borderBottom: '2px solid #1976d2',
                                        },
                                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                            borderBottom: userPerm ? '2px solid rgba(0, 0, 0, 0.87)' : '1px dashed #bdbdbd',
                                        },
                                        '& .Mui-disabled': {
                                            cursor: 'not-allowed',
                                        },
                                    }}
                                />
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', 
                                padding: editStatus ? '0px 10px' : '0px 10px 20px' 
                                }}>
                                <div style={{width:'140px', height:'15px', padding:'5px 0px 15px 0px', fontSize:'14px'}}>SGW</div>
                                <TextField
                                    id='sgw'
                                    select
                                    autoComplete='off'
                                    variant="standard"
                                    style={{ width: '100%' }}
                                    value={validSGWValue}
                                    onChange={handleSGWChange}
                                    disabled={editStatus || userPerm === false ? true : false}
                                    helperText={editStatus ? '수정 불가' : ''}
                                    FormHelperTextProps={{ style: { color: '#757575' } }}
                                    InputProps={{
                                        sx: {
                                            fontSize: '14px',
                                            '& .MuiInput-input': { // ← 변경
                                                padding: '8px 0px',
                                                color: 'rgba(0, 0, 0, 0.87)',
                                            },
                                            '&.Mui-disabled .MuiInput-input': {
                                                color: 'rgba(0, 0, 0, 0.87)',
                                                WebkitTextFillColor: 'rgba(0, 0, 0, 0.87)',
                                            },
                                        },
                                    }}
                                    sx={{
                                        // 언더라인 스타일
                                        '& .MuiInput-underline:before': {
                                            borderBottom: userPerm === false ? '1px dashed #bdbdbd' : '1px solid #bdbdbd',
                                        },
                                        '& .MuiInput-underline:after': {
                                            borderBottom: '2px solid #1976d2',
                                        },
                                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                            borderBottom: userPerm === false ? '1px dashed #bdbdbd' : '2px solid rgba(0, 0, 0, 0.87)',
                                        },
                                        // Mui-disabled 상태의 dotted를 dashed로 오버라이드
                                        '& .MuiInput-underline.Mui-disabled:before': {
                                            borderBottomStyle: 'dashed !important',
                                            borderBottomWidth: '1px',
                                            borderBottomColor: '#bdbdbd',
                                        },
                                        '& .Mui-disabled': {
                                            cursor: 'not-allowed',
                                        },
                                    }}
                                >
                                    {SGWData.map((option) => (
                                        <MenuItem
                                            sx={{
                                                fontSize: '14px',
                                                cursor: option.disable ? 'not-allowed' : 'pointer',
                                            }}
                                            key={option.value} 
                                            value={option.value} 
                                            disabled={option.disable}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', 
                                padding: editStatus ? '0px 10px' : '0px 10px 20px' 
                            }}>
                                <div style={{width:'140px', height:'15px', padding:'5px 0px 15px 0px', fontSize:'14px'}}>Type</div>
                                <TextField
                                    id='type'
                                    select
                                    autoComplete='off'
                                    variant="standard"
                                    style={{ width: '100%' }}
                                    value={IVNFGType}
                                    onChange={handleTypeChange}
                                    disabled={editStatus ? true : false}
                                    helperText={editStatus ? '수정 불가' : ''}
                                    FormHelperTextProps={{ style: { color: '#757575', fontSize:'11px' } }}
                                    InputProps={{
                                        sx: {
                                            fontSize: '14px',
                                            '& .MuiInput-input': { // ← 변경
                                                padding: '8px 0px',
                                                color: 'rgba(0, 0, 0, 0.87)',
                                            },
                                            '&.Mui-disabled .MuiInput-input': {
                                                color: 'rgba(0, 0, 0, 0.87)',
                                                WebkitTextFillColor: 'rgba(0, 0, 0, 0.87)',
                                            },
                                        },
                                    }}
                                    sx={{
                                        // 언더라인 스타일
                                        '& .MuiInput-underline:before': {
                                            borderBottom: userPerm === false ? '1px dashed #bdbdbd' : '1px solid #bdbdbd',
                                        },
                                        '& .MuiInput-underline:after': {
                                            borderBottom: '2px solid #1976d2',
                                        },
                                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                            borderBottom: userPerm === false ? '1px dashed #bdbdbd' : '2px solid rgba(0, 0, 0, 0.87)',
                                        },
                                        // Mui-disabled 상태의 dotted를 dashed로 오버라이드
                                        '& .MuiInput-underline.Mui-disabled:before': {
                                            borderBottomStyle: 'dashed !important',
                                            borderBottomWidth: '1px',
                                            borderBottomColor: '#bdbdbd',
                                        },
                                        '& .Mui-disabled': {
                                            cursor: 'not-allowed',
                                        },
                                    }}
                                >
                                    {SelOpt.SelectIvnfPeerGroupOption.map((option) => (
                                        <MenuItem 
                                            sx={{
                                                fontSize: '15px',
                                                cursor: option.disable ? 'not-allowed' : 'pointer',
                                            }}
                                            key={option.value} 
                                            value={option.value} 
                                        >
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', padding:'0px 10px 20px'}}>
                                <div style={{width:'140px', height:'15px', padding:'5px 0px 15px 0px', fontSize:'14px'}}>설명</div>
                                <TextField
                                    id='desc'
                                    autoComplete="off"
                                    variant="standard"
                                    style={{width:'100%'}}
                                    value={IVNFGDesc}
                                    onChange={handleChange}
                                    disabled={userPerm === false}
                                    FormHelperTextProps={{ style: { color: '#757575', fontSize:'11px' } }}
                                    InputProps={{
                                        sx: {
                                            fontSize: '14px',
                                            '& .MuiInput-input': { // ← 변경
                                                padding: '8px 0px',
                                                color: 'rgba(0, 0, 0, 0.87)',
                                            },
                                            '&.Mui-disabled .MuiInput-input': {
                                                color: 'rgba(0, 0, 0, 0.87)',
                                                WebkitTextFillColor: 'rgba(0, 0, 0, 0.87)',
                                            },
                                        },
                                    }}
                                    sx={{
                                        // 언더라인 스타일
                                        '& .MuiInput-underline:before': {
                                            borderBottom: userPerm ? '1px solid #bdbdbd' : '1px dashed #bdbdbd',
                                        },
                                        '& .MuiInput-underline:after': {
                                            borderBottom: '2px solid #1976d2',
                                        },
                                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                            borderBottom: userPerm ? '2px solid rgba(0, 0, 0, 0.87)' : '1px dashed #bdbdbd',
                                        },
                                        '& .Mui-disabled': {
                                            cursor: 'not-allowed',
                                        },
                                    }}
                                />
                            </Typography>
                            <Typography component='div' style={{fontSize:'15px', padding:'0px 10px'}}>
                                <div style={{minWidth:'140px',paddingBottom:'5px', fontSize:'14px'}}>가상 네트워크(VN) 목록</div>
                                <FormControl sx={{ width: '100%', minHeight:'50px'}}>
                                    <TableContainer component={Paper} sx={{
                                        background: '#F5F5F5',
                                    }}>
                                        <Card style={{
                                            backgroundColor: '#F5F5F5',
                                        }}>
                                            <div style={{padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center'}}> 
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                                    <Button 
                                                        variant="contained"
                                                        sx={{
                                                            margin:'0px 5px', 
                                                            background:'#3F51B5', 
                                                            padding:'4px 8px', 
                                                            fontSize:'13px',
                                                            minWidth:'40px',
                                                            height:'28px',
                                                            '&:hover': { backgroundColor: '#5A6ABE'}
                                                        }}
                                                        disabled={userPerm === false}
                                                        onClick={handleButtonEditVN} // 클릭 이벤트에 핸들러 연결
                                                    >
                                                        Add
                                                    </Button>
                                                    <AddEditVN
                                                        show={showSecondModal}
                                                        onHide={() => setShowSecondModal(false)}
                                                        VNData={rows}
                                                        onUpdate={handleUpdate}
                                                        SGWValue={SGWValue}
                                                    />
                                                    <Button
                                                        variant="contained"
                                                        sx={{
                                                            margin:'0px 5px', 
                                                            background:'#3F51B5', 
                                                            padding:'4px 8px', 
                                                            fontSize:'13px',
                                                            minWidth:'40px',
                                                            height:'28px',
                                                            '&:hover': { backgroundColor: '#5A6ABE'}
                                                        }}
                                                        disabled={selected.length === 0 || userPerm === false}
                                                        onClick={removeSelectedRows}
                                                    >
                                                        REMOVE
                                                    </Button>
                                                    {

                                                        <Button 
                                                            variant="contained"
                                                            sx={{
                                                                margin:'0px 5px', 
                                                                background:'#3F51B5', 
                                                                padding:'4px 8px', 
                                                                fontSize:'13px',
                                                                minWidth:'40px',
                                                                height:'28px',
                                                                '&:hover': { backgroundColor: '#5A6ABE'}
                                                            }}
                                                            disabled={userPerm === false}
                                                            onClick={handleButtonNEWVN} // 클릭 이벤트에 핸들러 연결
                                                        >
                                                            NEW
                                                        </Button>

                                                    }
                                                    <EditVR 
                                                        show={ModalEditVN} 
                                                        onHide={() => setModalEditVN(false)} 
                                                        VNEdit={false}
                                                        onRefresh={onRefresh}
                                                        onAddVrList={handleAddNewVRList} // 상태 업데이트 함수 전달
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
                                                maxHeight: 300, // 10개 row 높이에 맞게 조정 (예: 10 * 32px)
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
                                                                <React.Fragment key={row.id}>
                                                                    <TableRow
                                                                        hover
                                                                        onClick={(event) => handleClick(event, row.id)}
                                                                        role="checkbox"
                                                                        aria-checked={isItemSelected}
                                                                        tabIndex={-1}
                                                                        key={row.id} 
                                                                        selected={isItemSelected}
                                                                        sx={{
                                                                            '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                                                color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#808080", // '활성'이 아닐 때 글씨색 변경
                                                                                fontSize: '13px',
                                                                                '& > *': { borderBottom: 'unset' } 
                                                                            }
                                                                        }}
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
                                                                            <span style={{ display: 'flex', alignItems: 'center' }}>
                                                                                {/* enable이 1이 아닐 때 LinkOffIcon 표시 */}
                                                                                {row.enable !== 1 && (
                                                                                    <IconButton sx={{ padding: '0px' }}>
                                                                                        <LinkOffIcon sx={{ maxHeight: '40px', color: "#808080" }} />
                                                                                    </IconButton>
                                                                                )}
                                                                                {/* 이름 표시 */}
                                                                                {row.name}
                                                                                {/* vr_type이 1일 때 Chip 표시 */}
                                                                                {/* {row.vr_type !== 1 && (
                                                                                    <Chip
                                                                                        label={row.vr_type_str}
                                                                                        sx={{
                                                                                            width: '17px',
                                                                                            height: '17px',
                                                                                            color: 'white',
                                                                                            padding: '0px',
                                                                                            borderRadius: '3px',
                                                                                            marginLeft: '4px',
                                                                                            backgroundColor: Chk.ChkIsEnable(row.enable) ? '#161B5E' : '#808080',
                                                                                            '& .MuiChip-label': {
                                                                                                padding: '0 4px',
                                                                                                fontSize: '11px',
                                                                                            },
                                                                                        }}
                                                                                    />
                                                                                )} */}
                                                                            </span>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                </React.Fragment>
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
                                            <div style={{height:'30px', display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                                                <EnhancedTableToolbar 
                                                    numSelected={selected.length} 
                                                />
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
                        </CardContent>
                    </div>
                    <Divider />
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                            {
                            userPerm && (
                                <>
                            {
                                editStatus === true ? (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonEditIVNFG}
                                        disabled={!(passNm && passSGW)}
                                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                ) : (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonNEWIVNFG}
                                        disabled={!(passNm && passSGW)}
                                        sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                )
                            }
                            <Button variant="contained" 
                            onClick={handleCancleButton} 
                            sx={{
                                marginLeft:'20px', 
                                color: userPerm === true ? 'inherit' : 'white', 
                                backgroundColor:userPerm === true ? '#FFFFFF' : '#171C61', 
                                '&:hover': { 
                                backgroundColor: userPerm === true ? '#E8E8E8' : '#383C77'
                                }}}
                            >
                            {userPerm === true ? '취소' : '확인'}
                            </Button>

                            <BulkCmdList show={modalBulkCmd} onHide={cmdListClose} data={cmdData} />
                            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                            </>
                        )}
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default EditIVNFG;