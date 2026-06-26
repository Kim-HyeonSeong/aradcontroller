import { Box, ButtonBase, Checkbox, Divider, styled, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography } from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import React, { useState } from 'react';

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

const ProtocolHeadCells = [
    {
      id: 'proto_num',
      label: 'Number',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'name',
      label: 'Protocol',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'use_policy',
      label: '정책 목록 사용',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'use_sec_log',
      label: '비인가 로그 사용',
      numeric: false,
      disablePadding: true,
    },
];

const SystemSettingProtocol = ({ protocolInfo, setProtocolInfo }) => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleCheckboxChange = (protoNum, field) => {
        setProtocolInfo(prevInfo => 
            prevInfo.map(protocol => 
                protocol.proto_num === protoNum
                    ? { ...protocol, [field]: protocol[field] === 1 ? 2 : 1 }
                    : protocol
            )
        );
    };

    const visibleRows = rowsPerPage === -1 
        ? protocolInfo 
        : protocolInfo.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);


    return (
        <div style={{height:'100%', display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>
            <Typography component='div' sx={{border:'1px solid #DDDDDD'}}>
                <HoverableDiv component="div">
                    <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: '14-px', color: 'inherit' }}>Protocol</div>
                        <div style={{ fontSize: '12px', color: '#757575', whiteSpace: 'nowrap' }}>Protocol Map.</div>
                    </div>
                </HoverableDiv>
            </Typography>
            <TableContainer sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                <Table stickyHeader aria-label="sticky table" sx={{ minWidth: 650 }}>
                    <TableHead>
                        <TableRow>
                            {ProtocolHeadCells.map((headCell) => (
                                <TableCell
                                    key={headCell.id}
                                    align={headCell.numeric ? 'right' : 'left'}
                                    padding={headCell.disablePadding ? 'none' : 'normal'}
                                    sx={{ fontWeight: 'bold',
                                        padding: '2px 16px',
                                        fontSize: '13px',
                                     }}
                                >
                                    {headCell.label}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    {/* Table Body Component */}
                    <TableBody>
                        {visibleRows && visibleRows.length > 0 ? (
                            visibleRows.map((protocol, index) => (
                                <TableRow
                                    hover
                                    role="checkbox"
                                    tabIndex={-1}
                                    key={protocol.proto_num}
                                    sx={{ 
                                        cursor: 'pointer', 
                                        '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                            fontSize: '13px',
                                        },
                                    }}
                                >
                                    <TableCell
                                        key={ProtocolHeadCells[0].proto_num}
                                        align={ProtocolHeadCells[0].numeric ? 'right' : 'left'}
                                        padding={ProtocolHeadCells[0].disablePadding ? 'none' : 'normal'}
                                        sx={{ padding: '2px 16px', fontSize: '13px' }}
                                    >
                                        {protocol.proto_num}
                                    </TableCell>
                                    <TableCell
                                        key={ProtocolHeadCells[1].proto_num}
                                        align={ProtocolHeadCells[1].numeric ? 'right' : 'left'}
                                        padding={ProtocolHeadCells[1].disablePadding ? 'none' : 'normal'}
                                        sx={{ padding: '2px 16px', fontSize: '13px' }}
                                    >
                                        {protocol.name}
                                    </TableCell>
                                    <TableCell
                                        key={ProtocolHeadCells[2].proto_num}
                                        align={ProtocolHeadCells[2].numeric ? 'right' : 'left'}
                                        padding={ProtocolHeadCells[2].disablePadding ? 'none' : 'normal'}
                                        sx={{ padding: '2px 16px', fontSize: '13px' }}
                                    >
                                        <Checkbox
                                            checked={protocol.use_policy === 1}
                                            onChange={() => handleCheckboxChange(protocol.proto_num, 'use_policy')}
                                            sx={{ padding: '0px',
                                                '&.Mui-checked': {
                                                    color: '#171C61', // 원하는 색상
                                                }
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell
                                        key={ProtocolHeadCells[3].proto_num}
                                        align={ProtocolHeadCells[3].numeric ? 'right' : 'left'}
                                        padding={ProtocolHeadCells[3].disablePadding ? 'none' : 'normal'}
                                        sx={{ padding: '2px 16px', fontSize: '13px' }}
                                    >
                                        <Checkbox
                                            checked={protocol.use_sec_log === 1}
                                            onChange={() => handleCheckboxChange(protocol.proto_num, 'use_sec_log')}
                                            sx={{ padding: '0px',
                                                '&.Mui-checked': {
                                                    color: '#171C61', // 원하는 색상
                                                }
                                            }}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={7} align="center">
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
            <div style={{maxHeight: '30px', display: 'flex', justifyContent: 'right', alignItems: 'center', flexWrap: 'nowrap', flexShrink: 0}}>
                <TablePagination
                    sx={{
                        width: 'auto',
                        '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                            minHeight: '30px',
                            paddingLeft: '0px !important',
                            paddingRight: '0px !important',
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
                    count={protocolInfo.length}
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
        </div>
    );
}

export default SystemSettingProtocol;