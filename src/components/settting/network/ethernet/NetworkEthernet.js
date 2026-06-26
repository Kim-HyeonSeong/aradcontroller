import { Box, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import ArrowCircleUpIcon from '@mui/icons-material/ArrowCircleUp';
import ArrowCircleDownIcon from '@mui/icons-material/ArrowCircleDown';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import React, { useEffect, useState } from 'react';
import EditEthernetInterface2 from './EditEthernetInterface2';
import * as CvtNtwsEthCmd from '../../../bulk_cmd/convert/networks/ConvertNetworksEthernetCmd.js';
import * as CvtNtwsDhcpCmd from '../../../bulk_cmd/convert/networks/ConvertNetworksDhcpCmd.js';
import * as CstDef from '../../../../commons/CstDef.js';
import SesstionError from '../../../cards/SesstionError.js';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList.js';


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

const EthernetHeadCells = [
    {
      id: 'intf_name',
      label: 'Interface Name',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'eth_status',
      label: 'Status',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'cidr',
      label: 'IP Address/Prefix',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'gw',
      label: 'Gateway',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'type',
      label: 'Type',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'enable_dhcp',
      label: 'DHCP Server',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'v_domain',
      label: 'Virtual Domain',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'link_mode',
      label: 'Link Mode',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'mgmt_profile',
      label: 'Management Profile',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'desc',
      label: 'Description',
      numeric: false,
      disablePadding: true,
    },
];

function EnhancedTableHead(props) {
    const { order, orderBy, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                {EthernetHeadCells.map((headCell, idx) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding='none'
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            whiteSpace: 'nowrap',
                            padding: '4px 4px',
                            fontSize: '12px',
                            fontWeight: 600,
                            ...(idx === 0 && { paddingLeft: '30px' }) // 첫 번째 셀에만 적용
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
    onRequestSort: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
};


const NetworkEthernet = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selectedRow, setSelectedRow] = useState({});
    const [ethernetData, setEthernetData] = useState([]);
    const [vlanData, setVlanData] = useState([]);
    const [ethernetInfo, setEthernetInfo] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const sortedEthernetInfo = stableSort(ethernetInfo, getComparator(order, orderBy), orderBy);

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleDoubleClick = (row) => {
        setModalOpen(true);
        setSelectedRow(
            // ethernetData.find((eth) => eth.uuid === row.id)
            row.id
        );
    }

    const handleClose = () => {
        setModalOpen(false);
        setSelectedRow({});
        updateInfo();
    }

    const getAllEthernetInfo = async () => {
        let cmd = CvtNtwsEthCmd.getEthShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }

        setEthernetData(ret.data);
        return ret.data || [];
    }

    const getAllDhcpInfo = async () => {
        let cmd = CvtNtwsDhcpCmd.getDhcpShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }
        setVlanData(ret.data);
        return ret.data || [];
    }

    const updateInfo = async () => {
        const [ethernetData, dhcpData] = await Promise.all([
            getAllEthernetInfo(),
            getAllDhcpInfo()
        ]);

        let ethernetInfos = [];

        if (!Array.isArray(ethernetData) || !Array.isArray(dhcpData)) {
            setEthernetInfo([]);
            return;
        }

        for (let item of ethernetData) {
            var enable_dhcp = false
            var v_domain = ''
            dhcpData.forEach((el) => {
                if(el.link.intf_name === item.intf_name) {
                    enable_dhcp = true
                    v_domain = el.dhcp_option.virtual_domain_name
                }
            })
            var mode = String(item.eth_info.link_speed) + 'Mbps' + '/' + String(item.eth_info.link_duplex)
            ethernetInfos.push({
                id: item.uuid,
                eth_status: item.eth_info.link_state,
                intf_name: item.intf_name,
                cidr: item.curr_ip_addr,
                gw: item.ipv4_config.gateway,
                type: item.intf_type,
                enable_dhcp: enable_dhcp,
                v_domain: v_domain,
                link_mode: mode,
                mgmt_profile: item.mgmt_profile.profile_name,
                desc: item.intf_desc
            })
        }

        setEthernetInfo(ethernetInfos);
    }

    useEffect(() => {
        updateInfo();
    }, []);

    return (
        <div>
            <Card style={{ margin:'10px'}}>
                <TableContainer 
                    sx={{
                        maxHeight: '60vh', // 최대 높이 설정
                        overflowY: 'auto', // 세로 스크롤 활성화
                        overflowX: 'auto', // 가로 스크롤도 필요할 때 활성화
                    }}
                >
                <Table
                    stickyHeader aria-label="sticky table"
                    size={'small'}
                >
                    <EnhancedTableHead
                        order={order}
                        orderBy={orderBy}
                        onRequestSort={handleRequestSort}
                    />
                    <TableBody>
                        {sortedEthernetInfo?.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={10} style={{ textAlign: 'left' }}>
                                    <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                        <WarningIcon /> &nbsp;&nbsp;No data available
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedEthernetInfo.map((row, index) => (
                                <TableRow key={row.id || index}
                                    sx={{
                                        '& .MuiTableCell-root': { fontSize: '13px' },
                                        '&:hover': { backgroundColor: '#F7F7F7' }
                                    }}
                                    onDoubleClick={() => handleDoubleClick(row)}
                                >
                                    {/* Interface Name */}
                                    <TableCell padding="none" align="left" sx={{padding:'0px 4px', paddingLeft:'30px'}}>{row.intf_name}</TableCell>
                                    {/* Status */}
                                    <TableCell padding="none" align="left" sx={{padding:'0px 4px'}}>
                                        {row.eth_status === 'up' ? (
                                            <ArrowCircleUpIcon sx={{ color: '#4CAF50', fontSize: 25 }} />
                                        ) : (
                                            <ArrowCircleDownIcon sx={{ color: 'red', fontSize: 25 }} />
                                        )}
                                    </TableCell>
                                    {/* IP Address/Prefix */}
                                    <TableCell padding="none" align="left" sx={{padding:'0px 4px'}}>
                                        {Array.isArray(row.cidr)
                                            ? row.cidr.map((item, idx) => (
                                                <div key={idx}>
                                                    {item.ip_addr}/{item.net_mask}
                                                </div>
                                            ))
                                            : row.cidr
                                        }
                                    </TableCell>
                                    {/* Gateway */}
                                    <TableCell padding="none" align="left" sx={{padding:'0px 4px'}}>{row.gw}</TableCell>
                                    {/* Type */}
                                    <TableCell padding="none" align="left" sx={{padding:'0px 4px'}}>{row.type}</TableCell>
                                    {/* DHCP Server */}
                                    <TableCell padding="none" align="left" sx={{padding:'0px 4px'}}>
                                        {row.enable_dhcp
                                            ? <StarIcon sx={{ color: 'orange', fontSize: 20 }} />
                                            : <StarBorderIcon sx={{ color: 'grey', fontSize: 20 }} />
                                        }
                                    </TableCell>
                                    {/* Virtual Domain */}
                                    <TableCell padding="none" align="left" sx={{padding:'0px 4px'}}>{row.v_domain}</TableCell>
                                    {/* Link Mode */}
                                    <TableCell padding="none" align="left" sx={{padding:'0px 4px'}}>{row.link_mode}</TableCell>
                                    {/* Management Profile */}
                                    <TableCell padding="none" align="left" sx={{padding:'0px 4px'}}>{row.mgmt_profile}</TableCell>
                                    {/* Description */}
                                    <TableCell padding="none" align="left" sx={{padding:'0px 4px'}}>{row.desc}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
                </TableContainer>
            </Card>

            <EditEthernetInterface2 show={modalOpen} onHide={handleClose} data={selectedRow} />
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
        </div>
    );
};

export default NetworkEthernet;
