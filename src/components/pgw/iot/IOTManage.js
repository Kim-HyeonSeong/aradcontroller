import { Box, Button, Card, InputAdornment, TextField, IconButton, Typography, styled, TableHead, TableRow, TableCell, TableSortLabel, Tooltip, Menu, MenuItem, TableContainer, Table, TableBody, Checkbox, Chip, TablePagination, Toolbar, Divider, InputLabel, FormControl, Input } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { visuallyHidden } from '@mui/utils';
import PropTypes from 'prop-types';
import { getMonitoringToStr, getIdvcAliveToStr, getSnwRegStsToStr } from '../../../commons/ConvertValStr';
import { getAllowSetting } from '../../../service/Service';
import { SnackbarAlertContext } from '../../../actions/SnackbarAlert';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CvtIot from '../../bulk_cmd/convert/iot/ConvertIotDeviceCmd';
import * as CstDef from '../../../commons/CstDef';
import * as Chk from '../../../commons/CheckValue';
import EditIOT from './EditIOT';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';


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
        id: 'name',
        label: 'Name',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'ip_prefix_str',
        label: 'IP/Prefix',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'description',
        label: 'Description',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'mapped_dvc_nm',
        label: 'Connected PGW',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'monitoring_str',
        label: 'Monitoring',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'alive_str',
        label: 'Status',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'snw_reg_sts_str',
        label:  'SNW 등록',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'enable',
        numeric: false,
        disablePadding: true,
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
              <div>
              활성상태&nbsp;
              </div>
              <Tooltip title={
                <div>
                  <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <LinkIcon/>&nbsp;활성
                  </div>
                  <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <LinkOffIcon/>&nbsp;비활성
                  </div>
              </div>}>
                <HelpOutlineIcon />
              </Tooltip>
            </div>
          ),
    },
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
                        sx={{ padding: '4px 10px', fontSize:'13px', whiteSpace: 'nowrap' }}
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
        height: 40, // TextField의 전체 높이 조절
        width: 230, // TextField의 전체 너비 조절
        marginLeft: 10, // TextField의 왼쪽 여백 조절
    },
    '& .MuiInputBase-input': {
        paddingTop: 5, // 입력란 내부 상단 패딩 조절
        paddingBottom: 0, // 입력란 내부 하단 패딩 조절
    },
    '& .MuiInputLabel-root': {
        top: '-4px', // 라벨 상단 위치 조절
        left: 10, // 라벨의 왼쪽 여백 조절
        '&.Mui-focused, &.MuiFormLabel-filled': {
            top: '-8px', // 포커스 상태 및 값이 있을 때 라벨 위치 조절
        }
    }
});

const CustomToolbar = styled(Toolbar)({
    width: '30%',
    height: '30px',
    minHeight: '30px',
    '@media (min-width: 600px)': {
        minHeight: '30px',
    }
});

const IOTManage = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [selected, setSelected] = useState([]);
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [selectedIOT, setSelectedIOT] = useState({});
    const [IOTs, setIOTs] = useState([]);
    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값
    const [userPerm, setUserPerm] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [ModalEditIOT, setModalEditIOT] = useState(false);
    const [EditStatus, setEditStatus] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가
    
    const isSelected = (id) => selected.indexOf(id) !== -1;

    const { showSnackbar } = useContext(SnackbarAlertContext);

    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleCheckboxClick = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClick(event, id);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleEnableClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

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
            const newSelected = IOTs.map((n) => n.id);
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

    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ? IOTs.filter(row => {
                const IOTEnableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';

                return (
                    (row.name && row.name.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    (row.ip_prefix_str && row.ip_prefix_str.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    (row.description && row.description.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    (row.mapped_dvc_nm && row.mapped_dvc_nm.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    (row.monitoring_str && row.monitoring_str.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    (row.alive_str && row.alive_str.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    IOTEnableStr.includes(debouncedSearchValue)
                );
            })
            : IOTs;
    
        setFilteredRows(result);

        return rowsPerPage === -1
            ? result 
            :stableSort(result, getComparator(order, orderBy), orderBy)
        .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [debouncedSearchValue, order, orderBy, page, IOTs, rowsPerPage]);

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

    const getIotData = async () => {
        let cmd = CvtIot.getIotShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
        }

        if (ret.data) {
            if (ret.data !== null) {
                updateShowData(ret.data);
            }
        }
        setSelected([]);
    }

    const newIOT = () => {
        setModalEditIOT(true);
        setEditStatus(false);
    }

    const deleteIOTs = async () => {
        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성

        for (let selectedId of selected) {
            // VNData에서 id 값이 일치하는 데이터 찾기
            const iot = IOTs.find(item => item.id === selectedId);
    
            if (iot) {
                // 필요한 속성만 추출하여 item 객체 생성
                const item = {
                    id: iot.id,
                    name: iot.name,
                    enable: iot.enable,
                };
    
                console.log('item : ', item);
    
                // CvtVn.getVnDeleteToBulkCmd 호출
                const cmd = CvtIot.getIotDeleteToBulkCmd(item);
    
                // cmdData에 추가
                updatedCmdData.push(cmd);
            } else {
                console.warn(`ID ${selectedId}에 해당하는 VN을 찾을 수 없습니다.`);
            }
        }

        setCmdData(updatedCmdData);
        setModalBulkCmd(true);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        getIotData();
    }

    const copyIOT = () => {
    
    }

    const editIOT = async (IOT) => {
        //console.log(IOT);
        setSelectedIOT(IOT);
        setEditStatus(true);
        setModalEditIOT(true);
    }

    const enableIOTs = async (status) => {
        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성

        for (let selectedId of selected) {
            // VNData에서 id 값이 일치하는 데이터 찾기
            const iot = IOTs.find(item => item.id === selectedId);

            if (iot){

                let cmd = {};

                const item = {
                    id: iot.id,
                    name: iot.name,
                    enable: iot.enable,
                };

                if (status) {
                    if (Chk.ChkIsEnable(item.enable) !== true) {
                        console.log('활성화');
                        cmd = CvtIot.getIotEnableToBulkCmd(true, item);
                        updatedCmdData.push(cmd);
                    } 
                } else {
                    if (Chk.ChkIsEnable(item.enable) === true) {
                        console.log('비활성화');
                        cmd = CvtIot.getIotEnableToBulkCmd(false, item);
                        updatedCmdData.push(cmd);
                    }
                }
            }
        }

        setCmdData(updatedCmdData); // 상태 업데이트
        setModalBulkCmd(true);
        setAnchorEl(null);
    }

    const updateShowData = (recvData) => {
        let dummyData = [];
        for (let row of recvData) {
            let temp = { ...row };
            temp.ip_prefix_str = `${row.ip}/${row.netmask}`;
            temp.monitoring_str = getMonitoringToStr(row.enable, row.monitoring);
            temp.alive_str = getIdvcAliveToStr(row.enable, row.monitoring, row.alive);
            temp.snw_reg_sts_str = getSnwRegStsToStr(row.svc_ntwk_reg);
            temp.enable = row.enable != null ? row.enable : 1;
            dummyData.push(temp);
        }
        setIOTs(dummyData);
        //console.log(dummyData);
    }

    const errDialog = (msg) => {
        showSnackbar(msg, 'error');
    }

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
      }, []);

    useEffect(() => {
        getIotData();
    }, []);


    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <div style={{marginLeft:'10px', height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <div style={{fontSize:'25px', fontWeight:'bold', color:'#1976D2'}}>IoT Device 관리</div>
                    </div>
                </div>
                <div style={{ padding:'10px 15px', display:'flex', justifyContent:'space-between', alignItems:'center',fontSize: '20px',fontWeight: '500'}}>
                    <div style={{fontSize:'20px', display:'flex', justifyContent:'left', alignItems:'center' }}>
                        <div style={{fontSize:'20px'}}>IoT Device 목록</div>&nbsp;
                    </div>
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
                            onChange={handleSearchChange}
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
                <Divider />
                <TableContainer
                    sx={{
                        flex: 1,
                        minHeight: 0,
                        overflowY: 'auto',
                        overflowX: 'auto',
                    }}
                >
                <Table
                    stickyHeader aria-label="sticky table"
                    size={'small'}
                >
                        <EnhancedTableHead
                        numSelected={selected.length}
                        order={order}
                        orderBy={orderBy}
                        onSelectAllClick={handleSelectAllClick}
                        onRequestSort={handleRequestSort}
                        rowCount={visibleRows.length}
                        />

                        <TableBody>
                        {visibleRows?.map((row, index) => {
                            const isItemSelected = isSelected(row.id);
                            const labelId = `enhanced-table-checkbox-${index}`;


                            return (
                            <React.Fragment key={index}>
                            <TableRow
                                hover
                                role="checkbox"
                                aria-checked={isItemSelected}
                                tabIndex={-1}
                                key={index}
                                selected={isItemSelected}
                                onDoubleClick={() => editIOT(row)}
                                sx={{ cursor: 'pointer', 
                                '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                    fontSize: '13px',
                                    color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#808080", // '활성'이 아닐 때 글씨색 변경
                                    '& > *': { borderBottom: 'unset' }  
                                },
                            }}
                            >
                                <TableCell padding="checkbox"
                                    sx={{height:'30px', whiteSpace: 'nowrap', width: 'auto'}}
                                >
                                <Checkbox
                                    color="primary"
                                    checked={isItemSelected}
                                    onChange={(event) => {
                                        event.stopPropagation(); // 이벤트 버블링 방지
                                        handleCheckboxClick(event, row.id); // 아이템 선택 처리
                                    }}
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
                                <TableCell
                                    component="th"
                                    id={labelId}
                                    scope="row"
                                    padding="none"
                                    sx={{padding:'0px 10px'}}
                                    >
                                {row.name}
                                </TableCell>
                                <TableCell padding="none" sx={{padding:'0px 10px', whiteSpace: 'nowrap'}} align="left">{row.ip_prefix_str}</TableCell>
                                <TableCell padding="none" sx={{padding:'0px 10px', whiteSpace: 'nowrap'}} align="left">{row.description}</TableCell>
                                <TableCell padding="none" sx={{padding:'0px 10px', whiteSpace: 'nowrap'}} align="left">{row.mapped_dvc_nm}</TableCell>
                                <TableCell padding="none" sx={{padding:'0px 10px', whiteSpace: 'nowrap'}} align="left">{row.monitoring_str}</TableCell>
                                <TableCell padding="none" sx={{padding:'0px 10px', whiteSpace: 'nowrap'}} align="left">
                                    <Chip 
                                        label={row.alive_str}
                                        sx={{
                                            width: 'auto',
                                            height: '18px',
                                            color: 'white',
                                            padding: '0px',
                                            borderRadius: '5px',
                                            backgroundColor: Chk.ChkIsEnable(row.enable) === false ? '#808080' :
                                                                row.alive_str === 'ALIVE' ? '#00C250' : 
                                                                row.alive_str === 'DEAD' ? '#F7CF00' : 'black',
                                            '& .MuiChip-label': {  // MUI Chip 내부의 label 스타일을 직접 지정
                                                fontSize: '11px',
                                                padding: '0 4px',
                                            },
                                        }}
                                    />
                                </TableCell>
                                <TableCell padding="none" sx={{padding:'0px 10px', whiteSpace: 'nowrap'}} align="left">{row.snw_reg_sts_str}</TableCell>
                                <TableCell padding="none" sx={{padding:'0px 10px', whiteSpace: 'nowrap'}} align="left">
                                    {Chk.ChkIsEnable(row.enable) ? 
                                        <IconButton sx={{ color: "#00C853", padding:'0px' }}>
                                            <LinkIcon sx={{fontSize:'20px',}}/>
                                        </IconButton> : 
                                        <IconButton sx={{ color: "#808080", padding:'0px' }}>
                                            <LinkOffIcon sx={{fontSize:'20px',}}/>
                                        </IconButton>
                                    }
                                </TableCell>
                            </TableRow>
                            </React.Fragment>
                            );
                        })}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Divider />
                <div style={{height: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                    <EnhancedTableToolbar numSelected={selected.length} />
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
                {
                    userPerm && (
                        <div style={{ marginTop: 'auto', flexShrink: 0 }}>
                            <Divider />
                            <div style={{padding:'10px'}}>
                                <CustomTooltip title="IoT Device를 생성합니다."
                                    disableInteractive
                                >
                                    <span>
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
                                            onClick={newIOT} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                        >
                                            NEW
                                        </Button>
                                    </span>
                                </CustomTooltip>
                                
                                <CustomTooltip title="목록에서 선택한 IoT Device를 삭제합니다."
                                    disableInteractive
                                >
                                    <span>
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
                                            disabled={selected.length === 0}
                                            onClick={deleteIOTs}
                                        >
                                            DELETE
                                        </Button>
                                    </span>
                                </CustomTooltip>
                                
                                
                                {/* <Button
                                    variant="contained"
                                    sx={{
                                        margin:'0px 5px', 
                                        padding:'4px 8px', 
                                        fontSize:'13px',
                                        minWidth:'40px',
                                        height:'28px',
                                        background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                    }}
                                    disabled={selected.length === 0}
                                    onClick={copyIOT}
                                >
                                    COPY
                                </Button> */}

                                <CustomTooltip title="목록에서 선택한 IoT Device를 활성/비활성합니다."
                                    disableInteractive
                                >
                                    <span>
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
                                            disabled={selected.length === 0}
                                            onClick={handleEnableClick}
                                        >
                                            <Typography sx={{fontSize:'14px', display: 'flex', alignItems: 'center' }}>
                                                활성&nbsp;<ArrowDropDownIcon sx={{
                                                    color:'white',
                                                    transform: Boolean(anchorEl) ? 'rotate(180deg)' : 'rotate(0deg)',
                                                    transition: 'transform 0.3s ease'
                                                }}/> 
                                            </Typography>
                                        </Button>
                                    </span>
                                </CustomTooltip>
                                
                                <Menu
                                    anchorEl={anchorEl}
                                    open={Boolean(anchorEl)}
                                    onClose={handleClose}
                                    sx={{
                                    '& .MuiPaper-root': {
                                        minWidth: anchorEl ? anchorEl.clientWidth : 'auto',
                                    }
                                    }}
                                >
                                    <MenuItem 
                                        onClick={() => enableIOTs(true)} 
                                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'4px 10px' }}
                                    >
                                    활성
                                    </MenuItem>
                                    <MenuItem 
                                        onClick={() => enableIOTs(false)} 
                                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'4px 10px' }}
                                    >
                                    비활성
                                    </MenuItem>
                                </Menu>
                            {/* <CopySGW how={ModalCopySGW} onRefresh={getSGWAllData} onHide={() => setModalCopySGW(false)} selectedSGWId={selectedSGWId} /> */}
                        </div>
                        </div>
                    )
                }
            <EditIOT show={ModalEditIOT} onHide={() => setModalEditIOT(false)} onRefresh={getIotData} editStatus={EditStatus} selectedIOT={selectedIOT}/>
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            </div>
        </div>
    );
};

export default IOTManage;