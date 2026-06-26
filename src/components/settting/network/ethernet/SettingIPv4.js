import { Box, Button, ButtonGroup, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, TextField, Typography } from '@mui/material';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import WarningIcon from '@mui/icons-material/Warning';
import CancelIcon from '@mui/icons-material/Cancel';
import { visuallyHidden } from '@mui/utils';
import PropTypes from 'prop-types';
import React, { useState } from 'react';

const dhcpOptions = [
    { value: true, label: 'Manual' },
    { value: false, label: 'DHCP Client' }
];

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

const addressHeadCells = [
    {
      id: 'ip_addr',
      label: 'IP Address',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'net_mask',
      label: 'Netmask',
      numeric: false,
      disablePadding: true,
    },
];

function EnhancedTableHeadAddress(props) {
    const { order, orderBy, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                {addressHeadCells.map((headCell, idx) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'center'}
                        padding='none'
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            whiteSpace: 'nowrap',
                            padding: 'none',
                            fontSize: '12px',
                            fontWeight: 600,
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
                <TableCell padding='none' sx={{ width: '60px' }}></TableCell>
            </TableRow>
        </TableHead>
    );
}
  
EnhancedTableHeadAddress.propTypes = {
    onRequestSort: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
};

const CustomButton = styled('div')(({ theme, selected, position }) => ({
    fontSize: '14px', // 글씨 크기,
    padding: '4px 15px', // 안쪽 여백
    border: 'none', // 테두리 제거
    borderTopLeftRadius: position === 'first' ? '50px' : '0px',
    borderBottomLeftRadius: position === 'first' ? '50px' : '0px',
    borderTopRightRadius: position === 'last' ? '50px' : '0px',
    borderBottomRightRadius: position === 'last' ? '50px' : '0px',
    backgroundColor: selected ? '#171C61' : 'white', // 선택된 버튼과 선택되지 않은 버튼의 배경색
    color: selected ? 'white' : '#171C61', // 선택된 버튼과 선택되지 않은 버튼의 글씨 색상
    cursor: 'pointer', // 클릭 가능하게 설정
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    '&:hover': {
        backgroundColor: selected ? '#171C61' : '#f0f0f0', // 선택된 버튼과 선택되지 않은 버튼의 호버 배경색
    },
}));

const SettingIPv4 = ({data}) => {
    const [selectedMode, setSelectedMode] = useState(true);
    const [orderAddress, setOrderAddress] = useState('none'); // 'asc', 'desc', 'none'
    const [orderByAddress, setOrderByAddress] = useState(''); // 정렬 기준이 되는 속성명
    const [address, setAddress] = useState(data?.curr_ip_addr || []);
    const [ipAddr, setIpAddr] = useState('');
    const [netMask, setNetMask] = useState('');
   

    const handleButtonClick = (button) => {
        setSelectedMode(button);
    };

    const handleChange = (id, event) => {
        if (id === 'ip_addr') {
            setIpAddr(event.target.value);
        } else if (id === 'net_mask') {
            setNetMask(event.target.value);
        }
    }

    const handleChangeAddress = (field, event, idx) => {
        const newAddress = address.map((item, i) =>
            i === idx ? { ...item, [field]: event.target.value } : item
        );
        setAddress(newAddress);
    }

    const handleChangeNetmask = (event) => {
        
    }

    const addAddress = () => {

    }

    const deleteAddress = (id) => {
        const updatedAddress = address.filter((addr) => addr.id !== id);
        setAddress(updatedAddress);
    }

    const sortedAddress = stableSort(address, getComparator(orderAddress, orderByAddress), orderByAddress);

    const handleRequestSortAddress = (event, property) => {
        const isAsc = orderByAddress === property && orderAddress === 'asc';
        const isDesc = orderByAddress === property && orderAddress === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';

        setOrderAddress(newOrder);
        setOrderByAddress(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    function isValidIP(ip) {
        // IPv4 정규식
        return /^((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.|$)){4}$/.test(ip);
    }

    return (
        <div style={{padding:'16px'}}>
            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
            fontSize:'14px', padding:'5px 10px'}}>
                <div style={{width:'160px', height:'23px', padding:'5px 0px 5px 0px', fontSize:'14px', fontWeight:550}}>Addressing Mode</div>
                <Box sx={{ boxShadow: 3, borderRadius: 5 }}>
                    <ButtonGroup variant="text" aria-label="Basic button group"
                        sx={{
                            '& .MuiButton-root': {
                                fontSize: '10px !important',
                            },
                            height: '40px',
                            borderRadius: '5px',
                            '& .MuiButtonGroup-grouped:not(:last-of-type)': {
                                borderRight: 'none',
                            },
                            '& .MuiButtonGroup-grouped': {
                                borderColor: 'transparent',
                            }
                        }}
                    >
                        {dhcpOptions.map((button, index) => {
                            const isSelected = selectedMode === button.value;
                            const position = index === 0 ? 'first' : index === dhcpOptions.length - 1 ? 'last' : 'middle';
                            return (
                                <CustomButton
                                    key={button.value}
                                    selected={isSelected}
                                    position={position}
                                    onClick={() => handleButtonClick(button.value)}
                                >
                                    {button.label}
                                </CustomButton>
                            );
                        })}
                    </ButtonGroup>
                </Box>
            </Typography>
            {
                selectedMode &&(
                    <div style={{marginTop:'10px'}}>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                        fontSize:'14px', padding:'5px 10px'}}>
                            <div style={{display:'flex', justifyContent:'left', alignItems:'center', width:'160px', height:'23px', padding:'5px 0px 5px 0px', fontSize:'14px', fontWeight:550}}>
                                <div>Addresses</div>
                                <Button
                                    variant="contained"
                                    sx={{
                                        height:'23px',
                                        minWidth:'23px',
                                        margin:'0px 2px', 
                                        padding:'0px',
                                        boxShadow: 0,
                                        backgroundColor:'#fff', '&:hover': { backgroundColor: '#e8e8e8'}
                                    }}
                                    onClick={addAddress}
                                >
                                    <AddCircleIcon sx={{ fontSize: '16px', color: '#000' }} />
                                </Button>
                            </div>
                            <TableContainer 
                                sx={{
                                    maxHeight: '60vh', // 최대 높이 설정
                                    overflowY: 'auto', // 세로 스크롤 활성화
                                    overflowX: 'auto', // 가로 스크롤도 필요할 때 활성화
                                    border: '1px solid #E0E0E0',
                                    borderRadius: '3px',
                                }}
                            >
                                <Table
                                    stickyHeader aria-label="sticky table"
                                    size={'small'}
                                >
                                    <EnhancedTableHeadAddress
                                        order={orderAddress}
                                        orderBy={orderByAddress}
                                        onRequestSort={handleRequestSortAddress}
                                    />
                                    <TableBody>
                                        {sortedAddress?.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={10} style={{ textAlign: 'left' }}>
                                                    <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                        <WarningIcon /> &nbsp;&nbsp;No data available
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            sortedAddress.map((row, index) => (
                                                <TableRow key={row.uuid || index}
                                                    sx={{
                                                        '& .MuiTableCell-root': { fontSize: '13px' },
                                                        '&:hover': { backgroundColor: '#F7F7F7' }
                                                    }}
                                                >
                                                    <TableCell align="center" padding='none'>
                                                        <TextField
                                                            autoComplete='off'
                                                            id='ip_addr'
                                                            variant="outlined"
                                                            style={{width:'210px'}}
                                                            value={row.ip_addr}
                                                            onChange={e => handleChangeAddress('ip_addr', e, index)}
                                                            error={!isValidIP(row.ip_addr)}
                                                            helperText={!isValidIP(row.ip_addr) ? 'Please input a valid IP address' : ' '}
                                                            sx={{
                                                                '& .MuiOutlinedInput-root': {
                                                                    padding: '6px 0px', // 전체 필드 패딩
                                                                },
                                                                '& .MuiOutlinedInput-input': {
                                                                    fontSize: '14px',
                                                                    padding: '4px 12px', // 입력란 패딩
                                                                },
                                                                '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: '#171C61', // 포커스 시 테두리 색상
                                                                }
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell align="center" padding='none'>
                                                        <TextField
                                                            autoComplete='off'
                                                            id='net_mask'
                                                            variant="outlined"
                                                            style={{width:'210px'}}
                                                            value={row.net_mask}
                                                            onChange={e => handleChange('net_mask', e)}
                                                            sx={{
                                                                '& .MuiOutlinedInput-root': {
                                                                    padding: '6px 0px', // 전체 필드 패딩
                                                                },
                                                                '& .MuiOutlinedInput-input': {
                                                                    fontSize: '14px',
                                                                    padding: '4px 12px', // 입력란 패딩
                                                                },
                                                                '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: '#171C61', // 포커스 시 테두리 색상
                                                                }
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell align="center" padding='none'>
                                                        {/* 삭제 아이콘 또는 버튼 추가 가능 */}
                                                        <Button
                                                            variant="contained"
                                                            sx={{
                                                                height:'23px',
                                                                minWidth:'23px',
                                                                margin:'0px 2px', 
                                                                padding:'0px',
                                                                boxShadow: 0,
                                                                backgroundColor:'#fff', '&:hover': { backgroundColor: '#ffe8e8ff'}
                                                            }}
                                                            onClick={() => deleteAddress(row.id)}
                                                        >
                                                            <CancelIcon sx={{ fontSize: '16px', color: '#ff0000ff' }} />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Typography>
                    </div>
                )
            }
        </div>
    )
}

export default SettingIPv4;