import { Badge, Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Paper, styled, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tabs } from '@mui/material';
import React, { useEffect, useState } from 'react';
import WarningIcon from '@mui/icons-material/Warning';
import Draggable from 'react-draggable';
import SwipeableViews from 'react-swipeable-views';

function PaperComponent(props) {
    return (
      <Draggable
        handle="#draggable-dialog-title"
        cancel={'[class*="MuiDialogContent-root"]'}
      >
        <Paper {...props} />
      </Draggable>
    );
}

const StyledTabs = styled((props) => (
    <Tabs
        {...props}
        TabIndicatorProps={{ children: <span className="MuiTabs-indicatorSpan" /> }}
    />
  ))({
    '& .MuiTabs-indicator': {
        display: 'flex',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        top: '36px',
    },
    '& .MuiTabs-indicatorSpan': {
        maxWidth: '70%',
        width: '100%',
        backgroundColor: 'white',
        height:'2px'
    },
});
  
const StyledTab = styled((props) => <Tab disableRipple {...props} />)(
    ({ theme }) => ({
        textTransform: 'none',
        fontWeight: 450,
        fontSize: theme.typography.pxToRem(14),
        color: '#ACACAC',
        minHeight: '38px', // 탭의 최소 높이 설정
        padding: '8px 20px',
        flexGrow: 1, // 탭이 가용 공간을 채우도록 설정
        width: 'auto', // 탭의 너비를 자동으로 설정
        '&.Mui-selected': {
            color: 'white',
            backgroundColor: '#171C61', // 선택된 탭의 배경색 설정
        },
        '&.Mui-focusVisible': {
            backgroundColor: '#171C61',
        },
    }),
);

const PGWImportError = ({show, onHide, title, error, clear}) => {
    const [errorCnt, setErrorCnt] = useState(0);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [tableData, setTableData] = useState([]);
    const [value, setValue] = useState(0);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleChangeIndex = (index) => {
      setValue(index);
    };
    
    const handleClose = () => {
        setPage(0);
        setRowsPerPage(20);
        setValue(0);
        setErrorCnt(0);
        clear();  
        onHide();
    }

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const DataTable = ({ data }) => {
        const paginatedData = rowsPerPage === -1 
        ? data // 모든 데이터를 한 페이지에 표시
        : data.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

        return (
            <div>
                <TableContainer sx={{ width: '100%', maxWidth: 880 }}>
                    <Table sx={{ width: '100%', tableLayout: 'fixed' }} aria-label="simple table">
                        <TableHead>
                            <TableRow sx={{borderBottom:'2px solid #DDDDDD'}}>
                                <TableCell sx={{width:'5%', whiteSpace:'nowrap', padding:'4px', fontSize:'12px', fontWeight:'bold'}}>#</TableCell>
                                <TableCell sx={{width:'95%', whiteSpace:'nowrap', padding:'4px', fontSize:'12px', fontWeight:'bold'}}>REASON</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paginatedData?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} style={{ textAlign: 'left' }}>
                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedData.map((row, index) => (
                                    <TableRow
                                        key={index}
                                        sx={{
                                            width:'100%', 
                                            '&:last-child td, &:last-child th': { border: 0 }
                                        }}
                                    >
                                        <TableCell sx={{ width: '5%', whiteSpace: 'nowrap', padding: '4px' }}>
                                        {index + 1}
                                        </TableCell>
                                        <TableCell sx={{ width: '95%', whiteSpace: 'nowrap', padding: '4px' }}>
                                        {row}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                {
                    data.length === 0 ? null : (
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                            <div></div>
                            <TablePagination
                                sx={{
                                    width: 'auto',
                                    '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                        minHeight: '30px !important', // 툴바의 높이를 30px로 설정
                                        '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                            lineHeight: '1.4375em', // 기본 lineHeight 조정
                                            margin: '0', // 필요에 따라 margin 조정
                                            fontSize: '14px', // 폰트 크기 조정
                                        },
                                        '.MuiTablePagination-input': {
                                            height: '30px', // input 필드 높이 조정
                                            fontSize: '14px', // 폰트 크기 조정
                                            paddingLeft: '0px', // 왼쪽 padding 조정
                                            marginRight: '8px', // margin-right 설정
                                        },
                                        '.MuiSelect-select': {
                                            paddingLeft: '0px', // padding-left 설정,
                                            fontSize: '14px', // 폰트 크기 조정
                                        },
                                        '.MuiIconButton-root': {
                                            padding: '5px', // 아이콘 버튼의 padding 조정
                                        }
                                    },                    
                                }}
                                rowsPerPageOptions={[20, 50, { label: 'All', value: -1 }]}
                                component="div"
                                count={data.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                rowsPerPage={rowsPerPage}
                                page={page}
                                onPageChange={handleChangePage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                            />
                        </div>
                    )
                }
            </div>
        );
    };

    useEffect(() => {
        if (show) {
          console.log('title : ', title);
          const updatedTableData = {
            USER: error.user_account || [],
            IDEVICE: error.idevice || [],
            IDEVICE_DUPLI: error.idevice_ip_duplicated || [],
            PGW_GROUP: error.device_group || [],
            VN_GROUP: error.vn_group || [],
            POLICY_GROUP: error.service_policy_group || [],
            ETC: error.etc || []  // etc 값만 따로 저장
          };
      
          setTableData(updatedTableData);
        }
    }, [show, title]);
      
    useEffect(() => {
        // tableData가 변경될 때 실행
        const totalErrorCount = Object.values(tableData).reduce((acc, curr) => acc + curr.length, 0);
        setErrorCnt(totalErrorCount);
    }, [tableData]);

    return (
        <Dialog
            open={show}
            onClose={onHide}
            PaperComponent={PaperComponent}
            aria-labelledby="draggable-dialog-title"
            PaperProps={{
                sx: {
                  width: 'auto', // 원하는 너비로 설정
                  maxWidth: 'none', // 기본 maxWidth 제한을 해제
                  height: '80vh', // 원하는 높이로 설정
                },
            }}
        >
            <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'15px'}}>
                {title} Import Error Summary
            </DialogTitle>
            <DialogContent>
                <DialogContentText sx={{padding:'10px'}}>
                    <StyledTabs
                        value={value}
                        onChange={handleChange}
                        aria-label="styled tabs example"
                        sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 'unset' }}
                        variant="scrollable" // 스크롤 가능한 탭 설정
                        scrollButtons="auto" // 필요 시 스크롤 버튼 표시
                    >
                        <StyledTab
                            label={
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                USER ACCOUNT
                                <Badge
                                    component="div"
                                    color="secondary"
                                    badgeContent={error.user_account?.length || 0}
                                    sx={{
                                        display: 'flex',  // Badge를 flex로 처리하여 공간 확보
                                        alignItems: 'center',
                                        '& .MuiBadge-badge': {
                                            backgroundColor: '#CE0000', // 뱃지 색상 변경
                                            color: 'white', // 뱃지 텍스트 색상
                                            top: '-5px',
                                            right: '-10px',
                                            padding: '0 6px',  // 패딩으로 너비 조절
                                        },
                                    }}
                                />
                            </div>
                            }
                        />
                        <StyledTab
                            label={
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                IOT 디바이스
                                <Badge
                                    component="div"
                                    color="secondary"
                                    badgeContent={error.idevice?.length || 0}
                                    sx={{
                                        '& .MuiBadge-badge': {
                                            backgroundColor: '#CE0000', // 뱃지 색상 변경
                                            color: 'white', // 뱃지 텍스트 색상
                                            top: '-5px',
                                            right: '-10px',
                                            minWidth: 'auto',  // auto 너비 설정
                                            padding: '0 6px',  // 패딩으로 너비 조절
                                        },
                                    }}
                                />
                            </div>
                            }
                        />
                        <StyledTab
                            label={
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                IOT 디바이스 IP 중복
                                <Badge
                                    color="secondary"
                                    badgeContent={error.idevice_ip_duplicate?.length || 0}
                                    sx={{
                                        '& .MuiBadge-badge': {
                                            backgroundColor: '#CE0000',
                                            color: 'white',
                                            top: '-5px',
                                            right: '-10px',
                                        },
                                    }}
                                />
                            </div>
                            }
                        />
                        <StyledTab
                            label={
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                PGW GROUP
                                <Badge
                                    color="secondary"
                                    badgeContent={error.device_group?.length || 0}
                                    sx={{
                                        '& .MuiBadge-badge': {
                                            backgroundColor: '#CE0000',
                                            color: 'white',
                                            top: '-5px',
                                            right: '-10px',
                                        },
                                    }}
                                />
                            </div>
                            }
                        />
                        <StyledTab
                            label={
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                VN GROUP
                                <Badge
                                    color="secondary"
                                    badgeContent={error.vn_group?.length || 0}
                                    sx={{
                                        '& .MuiBadge-badge': {
                                            backgroundColor: '#CE0000',
                                            color: 'white',
                                            top: '-5px',
                                            right: '-10px',
                                        },
                                    }}
                                />
                            </div>
                            }
                        />
                        <StyledTab
                            label={
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                POLICY GROUP
                                <Badge
                                    color="secondary"
                                    badgeContent={error.service_policy_group?.length || 0}
                                    sx={{
                                        '& .MuiBadge-badge': {
                                            backgroundColor: '#CE0000',
                                            color: 'white',
                                            top: '-5px',
                                            right: '-10px',
                                        },
                                    }}
                                />
                            </div>
                            }
                        />
                        <StyledTab
                            label={
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                ETC
                                <Badge
                                    color="secondary"
                                    badgeContent={error.etc?.length || 0}
                                    sx={{
                                        '& .MuiBadge-badge': {
                                            backgroundColor: '#CE0000',
                                            color: 'white',
                                            top: '-5px',
                                            right: '-10px',
                                        },
                                    }}
                                />
                            </div>
                            }
                        />
                    </StyledTabs>
                    <Box>
                        <SwipeableViews
                            index={value}
                            onChangeIndex={handleChangeIndex}
                            enableMouseEvents
                            disabled  // 드래그 기능 비활성화
                            style={{ maxWidth: 'auto', padding:'0px 10px'}}
                            containerStyle={{ maxWidth: 'auto'}}
                        >
                            <div>{value === 0 && <DataTable data={tableData.USER || []} />}</div>
                            <div>{value === 1 && <DataTable data={tableData.IDEVICE || []} />}</div>
                            <div>{value === 2 && <DataTable data={tableData.IDEVICE_DUPLI || []} />}</div>
                            <div>{value === 3 && <DataTable data={tableData.PGW_GROUP || []} />}</div>
                            <div>{value === 4 && <DataTable data={tableData.VN_GROUP || []} />}</div>
                            <div>{value === 5 && <DataTable data={tableData.POLICY_GROUP || []} />}</div>
                            <div>{value === 6 && <DataTable data={tableData.ETC || []} />}</div>
                        </SwipeableViews>
                    </Box>
                </DialogContentText>
            </DialogContent>
            <DialogActions sx={{
                    display: 'flex',            // Flexbox 사용
                    justifyContent: 'center',   // 가로 가운데 정렬
                    alignItems: 'center',        // 세로 가운데 정렬
                    padding: '20px !important',        // 내부 padding
                    paddingTop: '0px !important',        // 내부 padding
            }}>
                <Button
                    onClick={handleClose}
                    color="primary"
                    variant="contained"
                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                >
                    확인
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default PGWImportError;