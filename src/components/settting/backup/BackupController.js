import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Card, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, Divider, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Tooltip, Typography } from '@mui/material';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import WarningIcon from '@mui/icons-material/Warning';
import DownloadIcon from '@mui/icons-material/Download';
import RestorePageIcon from '@mui/icons-material/RestorePage';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { SnackbarAlertContext } from '../../../actions/SnackbarAlert';
import { getUserInfo } from '../../../service/Service';
import SesstionError from '../../cards/SesstionError';
import * as CstDef from '../../../commons/CstDef';
import * as CvtAccWeb from '../../bulk_cmd/convert/account/ConvertAccountWebCmd';
import * as CvtBackupCont from '../../bulk_cmd/convert/backup/ConvertBackupCmd'
import * as CvtStr from '../../../../src/commons/ConvertValStr';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';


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
        id: 'db_file',
        label: '파일',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'version',
        label: 'Version',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'backup_date',
        label: '백업 일자',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'admin_name',
        label: '등록자',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'download',
        label: '내려받기',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'restore',
        label: '복원',
        numeric: false,
        disablePadding: true,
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
                <TableCell 
                    padding="checkbox"
                    sx={{
                        borderRight: '1px solid rgba(224, 224, 224, 1)', // 세로 줄 표시
                    }}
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
                {headCells.map((headCell, index) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            padding:'0px 10px',
                            borderRight: index !== headCells.length - 1 ? '1px solid rgba(224, 224, 224, 1)' : 'none',
                            fontSize: '13px',
                        }}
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
                    fontSize: '14px',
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

const BackupController = () => {
    const [backupData, setBackupData] = useState([]);

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [modalUpload, setModalUpload] = useState(false);
    const [importFile, setImportFile] = useState(null);
    const [fileName, setFileName] = useState('');
    const [infoText, setInfoText] = useState('*Controller DB를 선택해서 업로드 합니다.');
    const [infoTextColor, setInfoTextColor] = useState('inherit'); // 기본 색상

    const [modalReset, setModalReset] = useState(false);

    const boxRef = useRef(null);
    const inputRef = useRef(null);

    const acceptedFileTypes = ['.zip'];

    const [userPerm, setUserPerm] = useState({});

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    const isSelected = (row) => selected.findIndex(selectedRow => selectedRow.id === row.id) !== -1;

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

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    //테이블 관련 함수
    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleCheckboxClick = (event, row) => {
        const selectedIndex = selected.findIndex(selectedRow => selectedRow.id === row.id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selected, row);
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
    }

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
          const newSelected = backupData.map((n) => n);
          setSelected(newSelected);
          return;
        }
        setSelected([]);
    };

    const visibleRows = useMemo(() => {
        return rowsPerPage === -1
            ? backupData
            : stableSort(backupData, getComparator(order, orderBy), orderBy)
        .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [backupData, order, orderBy, page, rowsPerPage]);

    const getBackupController = async () => {
        let cmd = CvtBackupCont.getBackupContShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }

        if (ret.data) {
            return ret.data.backup_list;
        }
    };

    const getAdminAccounts = async () => {
        let cmd = CvtAccWeb.getAccWebShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            return ret.data;
        } else {
            return [];
        }
    };

    const getBackupRowData = async () => {
        const backupData = await getBackupController();
        const adminData = await getAdminAccounts();

        if (backupData.length && adminData.length) {
            const updatedBackupData = backupData.map(bk => {
                const admin = adminData.find(admin => admin.admin_id === bk.admin_id);
                return {
                    ...bk,
                    admin_name: admin ? admin.admin_name : 'Unknown',
                };
            });
        
            setBackupData(updatedBackupData);
            console.log(updatedBackupData);
        } else {
            setBackupData([]);
        }
    };

    const deleteDbs = async () => {
        for(let item of selected) {
            await deleteDb(item.id);
        }

        setSelected([]);
        getBackupRowData();
    }

    const deleteDb = async (id) => {
        let cmdList = [];

        for (let item of selected) {
            let cmd = CvtBackupCont.getBackupContDeleteToBulkCmd(item);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const setBackupController = async () => {
        let cmdList = [];
        let cmd = CvtBackupCont.getBackupContCreateToBulkCmd();
        cmd.seq_id = Number(cmdList.length) + 1;
        cmd.category_str = CvtStr.getBulkCategoryToStr(cmd.category);
        cmd.method_str = CvtStr.getBulkMethodToStr(cmd.method);
        cmd.result_str = CvtStr.getBulkProcToStr(cmd.result);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        clearForm();
        setCmdData([]);
        getBackupRowData();
        setSelected([]);
    }

    const onBackupDb = async () => {
        await setBackupController();
        await getBackupRowData();
    }

    const onDownloadDb = async (row) => {
        let cmd = CvtBackupCont.getBackupContDownloadToBulkCmd(row);

        setCmdData(cmd);
        setModalBulkCmd(true);
    }

    const onRestoreDb = async (row) => {
        let cmd = CvtBackupCont.getBackupContRestoreToBulkCmd(row);

        setModalBulkCmd(true);
        setCmdData(cmd);
    }

    const uploadDb = async () => {
        setModalUpload(true);
    }

    const sendUploadFile = async () => {
        console.log('Upload file:', importFile);

        let cmd = CvtBackupCont.getBackupContUploadToBulkCmd(importFile);

        setCmdData(cmd);
        setModalBulkCmd(true);
        setModalUpload(false);
    }

    const resetDb = async () => {
        setModalReset(true);
    }

    const initDbConfirm = async () => {
        let cmd = CvtBackupCont.getBackupContInitialToBulkCmd();

        setCmdData(cmd);
        setModalBulkCmd(true);
        setModalReset(false);
    }

    const handleClose = () => {
        clearForm();
        setModalUpload(false);
    };

    const resetClose = () => {
        setModalReset(false);
    }

    const clearForm = () => {
        setFileName('');
        setImportFile(null);
        // 파일 선택 시 텍스트를 원상태로 변경
        setInfoText('*Controller DB를 선택해서 업로드 합니다.');
        setInfoTextColor('inherit');
    }

    const handleFileUploadClick = () => {
        if (inputRef.current) {
            inputRef.current.click();
        }
    };

    const handleFileChange = (event) => {
        clearForm();

        if (event.target.files.length > 0) {
            const file = event.target.files[0];

            console.log('File selected:', file); // 파일 선택 확인

            if (validateFileType(file)) {
                setImportFile(file); // 파일 설정
                setFileName(file.name); // 파일 이름 설정

                // 파일이 유효할 때 경고 텍스트와 색상 변경
                setInfoText('*Controller DB를 선택해서 업로드 합니다.');
                setInfoTextColor('inherit');
            }
            else  {
                console.log('Invalid file type:', file); // 유효하지 않은 파일 타입 확인

                // 파일이 유효하지 않을 때 경고 텍스트와 색상 변경
                setInfoText('*Controller DB파일만 업로드 가능(*.zip)');
                setErrorMessage('*Controller DB파일만 업로드 가능(*.zip)');
                setErrorModal(true);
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

    useEffect(() => {
        getBackupRowData();
    }, []);

    useEffect(() => {
        const allowSetting = getUserInfo();
        setUserPerm(allowSetting);
    }, []);


    return (
        <div style={{ padding:'10px', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxSizing: 'border-box'}}>
            <div style={{padding:'0px', height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <div style={{fontSize:'20px', fontWeight:'bold', color:'#171C61', whiteSpace:'nowrap'}}>Controller Database</div>
                </div>
            </div>
            <TableContainer
                sx={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
            }}>
                <Table
                    sx={{ minWidth: 750, border: '1px solid rgba(224, 224, 224, 1)'}}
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
                        {visibleRows?.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} style={{ textAlign: 'left' }}>
                                    <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                        <WarningIcon /> &nbsp;&nbsp;No data available
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            visibleRows?.map((row, index) => {
                                const isItemSelected = isSelected(row);
                                const labelId = `enhanced-table-checkbox-${index}`;

                                return (
                                    <TableRow
                                        hover
                                        //onClick={(event) => handleClick(event, row.id)}
                                        role="checkbox"
                                        aria-checked={isItemSelected}
                                        tabIndex={-1}
                                        key={row.id}
                                        selected={isItemSelected}
                                        //onDoubleClick={() => handleDoubleClick(row)}
                                        sx={{
                                            cursor: 'pointer',                                                                            '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                            '& > *': { borderBottom: 'unset' },
                                                fontSize: '13px', // 폰트 사이즈 조정  
                                            },
                                        }}
                                    >
                                        <TableCell padding="checkbox"
                                            sx={{
                                                height:'30px', 
                                                borderRight: '1px solid rgba(224, 224, 224, 1)', // 세로 줄 표시
                                            }}
                                        >
                                            <Checkbox
                                                color="primary"
                                                checked={isItemSelected}
                                                onChange={(event) => {
                                                    event.stopPropagation(); // 이벤트 버블링 방지
                                                    handleCheckboxClick(event, row); // 아이템 선택 처리
                                                }}
                                                inputProps={{
                                                'aria-labelledby': labelId,
                                                }}
                                                sx={{
                                                    '&.Mui-checked': {
                                                        color: '#171C61', // 원하는 색상
                                                    }
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell
                                            component="th"
                                            id={labelId}
                                            scope="row"
                                            padding="none"
                                            sx={{
                                                padding:'0px 10px',
                                                borderRight: '1px solid rgba(224, 224, 224, 1)', // 세로 줄 표시
                                                fontSize: '13px',
                                            }}
                                        >
                                            {row.db_file}
                                        </TableCell>
                                        <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize: '13px', whiteSpace:'nowrap'}} align="left">{row.version}</TableCell>
                                        <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize: '13px', whiteSpace:'nowrap'}} align="left">{row.backup_date}</TableCell>
                                        <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize: '13px', whiteSpace:'nowrap'}} align="left">{row.admin_name}</TableCell>
                                        <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', }} align="left">
                                            <Button
                                                variant="contained" 
                                                sx={{
                                                    margin:'0px 5px',
                                                    color:'white',
                                                    background:'#3F51B5', 
                                                    '&:hover': { backgroundColor: '#5A69BE'},
                                                    padding: '2px 2px',
                                                    minWidth: '44px',
                                                }}
                                                onClick={() => {onDownloadDb(row)}}
                                            >
                                                <DownloadIcon sx={{fontSize:'17px'}}/>
                                            </Button>
                                        </TableCell>
                                        <TableCell padding="none" sx={{padding:'0px 10px'}} align="left">
                                            <Button
                                                variant="contained" 
                                                sx={{
                                                    margin:'0px 5px',
                                                    color:'white',
                                                    background:'#3F51B5', 
                                                    '&:hover': { backgroundColor: '#5A69BE'},
                                                    padding: '2px 2px',
                                                    minWidth: '44px',
                                                }}
                                                onClick={() => {onRestoreDb(row)}}
                                            >
                                                <RestorePageIcon sx={{fontSize:'17px'}}/>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
            <Divider />
            <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', minWidth: 750}}>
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
                    count={visibleRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
            <div style={{padding:'10px', flexShrink: 0}}>
                <CustomTooltip title="Controller DB를 백업합니다." placement="bottom">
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
                        onClick={onBackupDb} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                    >
                        NEW
                    </Button>
                </CustomTooltip>
                <CustomTooltip title="목록에서 선택한 Controller DB를 삭제합니다." placement="bottom">
                    <span style={{ display:'inline-block'}}>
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
                            onClick={deleteDbs}
                        >
                            DELETE
                        </Button>
                    </span>
                </CustomTooltip>
                <CustomTooltip title="Controller DB를 서버에 업로드합니다." placement="bottom">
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
                        onClick={uploadDb}
                    >
                        UPLOAD
                    </Button>
                </CustomTooltip>
                <CustomTooltip title="Controller DB를 초기화합니다." placement="bottom">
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
                        onClick={resetDb}
                    >
                        INIT
                    </Button>
                </CustomTooltip>
            </div>
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />

            <Dialog
                open={modalUpload}
                onClose={handleClose}
                PaperProps={{
                    sx: {
                        minWidth: '550px',  // 여기서 minWidth를 설정
                    },
                }}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (ModalBulkCmd || errorModal) return;
                    e.preventDefault();
                    sendUploadFile();
                }}
            >
                <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px', padding:'16px'}}>
                    Controller DB 추가
                </DialogTitle>
                <DialogContent sx={{ display:'flex', alignItems:'center', justifyContent:'center', paddingTop:'10px !important', padding:'10px 20px'}}>
                    <div style={{minWidth:'100px',paddingBottom:'5px', fontSize:'14px'}}>파일 추가</div>
                    <div style={{width:'100%'}}>
                    <Box 
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            borderBottom: '1px solid #AAAAAA',
                            padding: '6px 0px',
                            '&:hover': {
                                borderColor: '#5A6ABE',
                            }, 
                        }}
                        ref={boxRef}
                    >
                        <AttachFileIcon sx={{color:'#AAAAAA', fontSize:'25px'}}/>
                            <TextField
                                autoComplete="off"
                                variant="outlined" // ← 변경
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
                            sx={{  margin: '2px 0px 0px', fontSize: '13px', color: infoTextColor }}
                        >
                        {infoText}
                    </Typography>
                    </div>
                </DialogContent>
                <Divider />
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

            <Dialog
                open={modalReset}
                onClose={resetClose}
                PaperProps={{
                    sx: {
                        minWidth: '400px',  // 여기서 minWidth를 설정
                    },
                }}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (ModalBulkCmd || errorModal) return;
                    e.preventDefault();
                    initDbConfirm();
                }}
            >
                <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'15px', padding:'8px 16px'}}>
                    안내
                </DialogTitle>
                <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 20px'}}>
                    <Typography 
                        component='div' 
                        sx={{ margin: '2px 0px 0px', fontSize: '14px'}}
                    >
                        DB 초기화시 Controller의 모든 DB가 초기화 되고 <br/> 
                        초기화 후 Controller가 재시작됩니다. 진행하시겠습니까?
                    </Typography>
                </DialogContent>
                <Divider />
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
                        onClick={initDbConfirm}
                        color="primary"
                        variant="contained"
                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >
                        확인
                    </Button>
                    <Button onClick={resetClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                        취소
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default BackupController;