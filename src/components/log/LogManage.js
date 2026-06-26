import React, { useContext, useEffect } from 'react';
import { api } from '../../api/Axios';
import { Button, CardContent, List, ListItem, ListItemText } from '@mui/material';
import { Card } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import GetAppIcon from '@mui/icons-material/GetApp';
import RefreshIcon from '@mui/icons-material/Refresh';
import dayjs from 'dayjs';
import 'dayjs/locale/ko'; // Korean locale
import MenuItem from '@mui/material/MenuItem';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import WarningIcon from '@mui/icons-material/Warning';
import {Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Box, TextField } from '@mui/material';
import { useState } from 'react';
import { alpha } from '@mui/material/styles';
import Switch from '@mui/material/Switch';
import { PickersDay } from '@mui/x-date-pickers/PickersDay/PickersDay';
import { LineChart } from '@mui/x-charts/LineChart';
import { axisClasses } from '@mui/x-charts/ChartsAxis';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import { useRef } from 'react';
import EditPacket from './EditPacket';
import { getAllowSetting } from '../../service/Service';
import { getDvcTpToStr } from '../../commons/ConvertValStr';
import * as SelectOption from '../../commons/SelectOption'
import * as CvtSys from '../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import * as CstDef from '../../commons/CstDef';
import { applyCmd } from '../bulk_cmd/api/ApplyCmdList';
import { SnackbarAlertContext } from '../../actions/SnackbarAlert';
import SesstionError from '../cards/SesstionError';

const API_LOG_URL = '/api/v1/history/security_log';
const API_LOG_BRIEF_URL = '/api/v1/history/security_log/brief_info';
const API_LOG_TOP_DEVICE_URL = '/api/v1/history/security_log/top_device_info';
const API_LOG_CHART_URL = '/api/v1/history/security_log/chart_info';
const API_LOG_EXCEPT_URL = '/api/v1/history/security_log/filter_info';
const API_LOG_EXPORT_URL = '/api/v1/history/security_log/export';


const LogManage = () => {
    const month = new Date().getMonth() + 1;
    const [startDay, setStartDay] = useState(dayjs().subtract(7, 'day'));
    const [endDay, setEndDay] = useState(dayjs());
    const [dvcType, setDvcType] = useState(0x0);
    const [protocol, setProtocol] = useState(255);
    const [dvcName, setDvcName] = useState('');
    const [srcIP, setSrcIP] = useState('');
    const [srcPort, setSrcPort] = useState('');
    const [dstIP, setDstIP] = useState('');
    const [dstPort, setDstPort] = useState('');
    const [passSearch, setPassSearch] = useState(false);

    const [ProtocolData, setProtocolData] = useState([]);
    
    const [logData, setLogData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({
        rowsNumber: 0,
        nextPage: 1,
        lastPage: 1,
    });

    const [hoverIndex, setHoverIndex] = useState(null);
    const [summaryHoverIndex, setSummaryHoverIndex] = useState(null); // Summary 카드의 호버 상태 관리
    const [topDeviceHoverIndex, setTopDeviceHoverIndex] = useState(null); // Top Device 카드의 호버 상태 관리
    const [logChartData, setLogChartData] = useState([]);
    const [xAxisData, setXAxisData] = useState([]);
    const [yShow, setYShow] = useState(false);
    const [briefData, setBriefData] = useState([]);
    const [topDvcData, setTopDvcData] = useState([]);

    const [exceptPkt, setExceptPkt] = useState('');
    const [exceptPort, setExceptPort] = useState('');

    const [isDetailSwitch, setIsDetailSwitch] = useState(false);
    const [ModalPkt, setModalPkt] = useState(false);
    const [userPerm, setUserPerm] = useState(false);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const { showSnackbar } = useContext(SnackbarAlertContext);

    const [otherChartSetting, setOtherChartSetting] = useState({
        height: 300,
        yAxis: [
            {
                label: '차단수',
                min: 0,
                max: 5,
                tickMinStep: 1,
            }
        ],
        grid: { horizontal: true },
        sx: {
            transform: 'translateX(10px)',
            [`& .${axisClasses.left} .${axisClasses.label}`]: {
                transform: 'translateX(-10px)',
            },
        },
    });
    
    const onInitBrief = () => {
        const initialData = [
          { id: 0, name: '전체 장비수', field: 0 },
          { id: 1, name: '차단수', field: 0 },
          { id: 2, name: `${month}월 차단수`, field: 0 },
        ];
        setBriefData(initialData);
    };

    // 스위치 상태 변경을 처리하는 함수
    const handleDetailSwitchChange = (event) => {
        setIsDetailSwitch(event.target.checked);

        // 스위치가 꺼진경우
        if (event.target.checked === false) {
            // 초기화
            setDvcName('');
            setSrcIP('');
            setSrcPort('');
            setDstIP('');
            setDstPort('');
            setDvcType(0x0);
            setProtocol('전체');
        }
    };

    const handleDvcChange = (event) => {
        setDvcType(event.target.value);
    };

    const handleProtocolChange = (event) => {
        setProtocol(event.target.value);
    };

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'dvcName') {
            setDvcName(value);
        } else if (id === 'srcIP') {
            setSrcIP(value);
        } else if (id === 'srcPort') {
            setSrcPort(value);
        } else if (id === 'dstIP') {
            setDstIP(value);
        } else if (id === 'dstPort') {
            setDstPort(value);
        }
    };

    const CustomTooltip = styled(({ className, ...props }) => (
        <Tooltip {...props} classes={{ popper: className }} />
      ))(({ theme }) => ({
        [`& .${tooltipClasses.arrow}`]: {
          color: theme.palette.common.white,
        },
        [`& .${tooltipClasses.tooltip}`]: {
            backgroundColor: '#3F51B5',
            fontSize: '12px', // 툴팁의 텍스트 크기 조정
            padding: '8px', // 툴팁의 패딩 조정
            maxWidth: '200px', // 툴팁의 최대 너비 조정
        },
    }));

    const CustomTooltip2 = styled(({ className, ...props }) => (
        <Tooltip {...props} classes={{ popper: className }} />
    ))(({ theme }) => ({
        [`& .${tooltipClasses.arrow}`]: {
          color: theme.palette.common.white,
        },
        [`& .${tooltipClasses.tooltip}`]: {
            backgroundColor: '#3F51B5',
            fontSize: '10px', // 툴팁의 텍스트 크기 조정
            padding: '10px', // 툴팁의 패딩 조정
            maxWidth: '1200px', // 툴팁의 최대 너비 조정
        },
    }));

    const label = { inputProps: { 'aria-label': 'Color switch demo' } };

    const handleMouseEnter = (index) => {
        setHoverIndex(null);
        setHoverIndex(index);
    };

    const handleMouseLeave = () => {
        setHoverIndex(null);
    };

    let animationFrame;

    const handleSummaryMouseEnter = (index) => {
        if (animationFrame) cancelAnimationFrame(animationFrame);
        animationFrame = requestAnimationFrame(() => {
            setSummaryHoverIndex(index);
        });
    };
    
    const handleSummaryMouseLeave = () => {
        if (animationFrame) cancelAnimationFrame(animationFrame);
        animationFrame = requestAnimationFrame(() => {
            setSummaryHoverIndex(null);
        });
    };
    
    const handleTopDeviceMouseEnter = (index) => {
        setTopDeviceHoverIndex(index);
    };
    
    const handleTopDeviceMouseLeave = () => {
        setTopDeviceHoverIndex(null);
    };

    const modalPacketOpen = () => {
        if (userPerm === true) {
            setModalPkt(true);
        }
    };
   
    // 컴포넌트 내부에서 테이블 컨테이너를 참조하기 위한 useRef 생성
    const tableContainerRef = useRef(null);

    const handleScroll = (event) => {
        const { scrollTop, clientHeight, scrollHeight } = event.currentTarget;

        // 페이지 끝에 도달했는지 확인
        if (scrollHeight - scrollTop <= clientHeight + 10) { // 10px의 여유 마진을 둡니다.
            // 데이터 로딩 중이거나 마지막 페이지에 도달한 경우 로드하지 않습니다.
            if (!loading && pagination.nextPage <= pagination.lastPage) {
                getLogMore(pagination.nextPage);
            }
        }
    }

    const handleError = (message) => {
        setErrorMessage(message); // 에러 메시지 저장
        setErrorModal(true); // SesstionError 모달 열기
    };

    // 새로고침 버튼 클릭 시
    const refreshButton = () => {
        setStartDay(dayjs().subtract(7, 'day'));
        setEndDay(dayjs());

        setDvcType(0x0);
        setProtocol('전체');
        setDvcName('');
        setSrcIP('');
        setSrcPort('');
        setDstIP('');
        setDstPort('');

        setPagination((prev) => ({
            ...prev,
            rowsNumber: 0,
            nextPage: 1,
            lastPage: 1,
        }));

        // 스크롤을 맨 위로 이동
        if (tableContainerRef.current) {
            tableContainerRef.current.scrollTop = 0;
        }

        setIsDetailSwitch(false);
    };

    // 검색 버튼 클릭 시
    const searchButton = () => {
        onLogTopDevice();
        onLogchart();

        const addr = getAddrParams(1);
        getData(addr, true); // 검색 시 isSearch 플래그를 true로 전달

        // 스크롤을 맨 위로 이동
        if (tableContainerRef.current) {
            tableContainerRef.current.scrollTop = 0;
        }
    };

    const handleClear = (id, onClear) => {
        onClear();
        if (id === 'start') {
            setStartDay(null);
        } else if (id === 'end') {
            setEndDay(null);
        }
        setPassSearch(false);
    };

    const handleToday = (id) => {
        const today = dayjs();
        if (id === 'start') {
            setStartDay(today);
        } else if (id === 'end') {
            setEndDay(today);
        }
    };
    
    const DarkBlueSwitch = styled(Switch)(({ theme }) => ({
        '& .MuiSwitch-switchBase.Mui-checked': {
            color: '#383C77',
            '&:hover': {
                backgroundColor: alpha('#383C77', theme.palette.action.hoverOpacity),
            },
        },
        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
            backgroundColor: '#383C77',
        },
    }));

    const buildShowLogExceptData = (recvData) => {
        let pkt = '';
        if (recvData.show_multicast === 1) {
            pkt += 'MC';
        } else {
            pkt += 'none';
        }
        setExceptPkt(pkt);
    
        let port = '';
        if (recvData.port_list_array.length > 0) {
            port = recvData.port_list_array.join(', ');
        } else {
            port = 'none';
        }
        setExceptPort(port);
    };

    const buildChartData = (recvData) => {
        let yshow = false;
        let date = [];
        let total = [];
        let tcp = [];
        let udp = [];
        let icmp = [];
        let other = [];
    
        if (recvData !== null) {
            yshow = true;
            recvData.forEach((row) => {
                date.push(row.md);
                total.push(row.total !== undefined ? row.total : 0);
                tcp.push(row.tcp !== undefined ? row.tcp : 0);
                udp.push(row.udp !== undefined ? row.udp : 0);
                icmp.push(row.icmp !== undefined ? row.icmp : 0);
                other.push(row.other !== undefined ? row.other : 0);
            });
        }
    
        setChartXnY(yshow, date, total, tcp, udp, icmp, other);
    };
    
    const setChartXnY = (yshow, date, total, tcp, udp, icmp, other) => {
        setYShow(yshow);
        setXAxisData(date);

            // 모든 데이터 중 최대값 구하기
        const allValues = [...total, ...tcp, ...udp, ...icmp, ...other];
        const maxValue = Math.max(5, ...allValues);

        setLogChartData([
            { label: 'Total', data: total },
            { label: 'TCP', data: tcp },
            { label: 'UDP', data: udp },
            { label: 'ICMP', data: icmp },
            { label: 'Other', data: other },
        ]);
        setOtherChartSetting(prev => ({
            ...prev,
            yAxis: [{
                ...prev.yAxis?.[0],
                min: 0,
                max: maxValue,
            }]
        }));
    };
    
    const onLogExceptData = async () => {
        try {
            const response = await api.get(API_LOG_EXCEPT_URL);
            if (response.data) {
                console.log(response.data);
                const recvData = response.data.message;
                buildShowLogExceptData(recvData);
            } else {
            throw new Error('failed to obtain data');
            }
        } catch (error) {
            console.error(error);
            let str = '';
            if (error.response.data === 'Failed to Get Admin ID') {
                str = error.response.data;
            } else {
                str = '제외 포트 조회 실패';
            }
            setErrorMessage(str);
            setErrorModal(true);
        }
    };

    const getAddrParamsTopDevice = () => {
        const params = new URLSearchParams();
        params.append('start_date', startDay.format('YYYY-MM-DD'));
        params.append('end_date', endDay.format('YYYY-MM-DD'));
        return `${API_LOG_TOP_DEVICE_URL}?${params.toString()}`;
    };

    const getAddrParamsLogChart = () => {
        const params = new URLSearchParams();
        params.append('start_date', startDay.format('YYYY-MM-DD'));
        params.append('end_date', endDay.format('YYYY-MM-DD'));
        return `${API_LOG_CHART_URL}?${params.toString()}`;
    };

    const getAddrExportParams = () => {
        const params = new URLSearchParams();
        params.append('start_date', startDay.format('YYYY-MM-DD'));
        params.append('end_date', endDay.format('YYYY-MM-DD'));
        return `${API_LOG_EXPORT_URL}?${params.toString()}`;
    };

    const getCurrentDateFormatted = () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const day = now.getDate().toString().padStart(2, '0');
        return `${year}${month}${day}`;
    };

    const getAddrParams = (page) => {
        const params = new URLSearchParams();
        params.append('page_num', String(page));
        params.append('page_size', String(50));
        params.append('start_date', startDay.format('YYYY-MM-DD'));
        params.append('end_date', endDay.format('YYYY-MM-DD'));
        if (dvcName !== '') {
            params.append('dvc_nm', String(dvcName));
        }
        if (dvcType !== 0x0) {
            params.append('dvc_tp', String(dvcType));
        }
        if (protocol !== '전체') {
            params.append('protocol', String(protocol));
        }
        if (srcIP !== '') {
            params.append('src_ip', String(srcIP));
        }
        if (srcPort !== '') {
            params.append('src_port', String(srcPort));
        }
        if (dstIP !== '') {
            params.append('dest_ip', String(dstIP));
        }
        if (dstPort !== '') {
            params.append('dest_port', String(dstPort));
        }
        return `${API_LOG_URL}?${params.toString()}`;
    };

    const buildShowLogData = (recvData, isSearch = false) => {
        let dummyData = [];
        recvData.security_log.forEach((row, index) => {
            let temp = {};
            temp.index = Number(index) + 1;
            temp.date = row.update_time;
            temp.dvc_nm = row.dvc_nm;
            temp.dvc_type = getDvcTpToStr(row.dvc_tp);
            temp.protocol = row.protocol;
            temp.src_ip = row.src_ip_string;
            temp.src_port = row.src_port;
            temp.src_mac = getEventMsgToSrcMac(row.event_msg);
            temp.dst_ip = row.dst_ip_string;
            temp.dst_port = row.dest_port;
            temp.dst_mac = getEventMsgToDstMac(row.event_msg);
            temp.action = row.action;
            temp.in = getEventMsgToInIf(row.event_msg);
            temp.out = getEventMsgToOutIf(row.event_msg);
            temp.msg = row.event_msg;
            dummyData.push(temp);
        });
    
        if (isSearch) {
            setLogData(dummyData);
        } else {
            setLogData((prevData) => [...prevData, ...dummyData]);
        }
            setLoading(false);
    };

    const getEventMsgToSrcMac = (event_msg = '') => {
        const arr = event_msg.split(' ');
        for (let str of arr) {
            if (str.includes('MAC=')) {
                return String(str.substr(22, 17));
            }
        }
        return 'none';
    };
    
    const getEventMsgToDstMac = (event_msg = '') => {
        const arr = event_msg.split(' ');
        for (let str of arr) {
            if (str.includes('MAC=')) {
                return String(str.substr(4, 17));
            }
        }
        return 'none';
    };
      
    const getEventMsgToInIf = (event_msg = '') => {
        const arr = event_msg.split(' ');
        for (let str of arr) {
            if (str.includes('IN=')) {
                const arr2 = str.split('=');
                return String(arr2[arr2.length - 1]);
            }
        }
        return 'none';
    };
      
    const getEventMsgToOutIf = (event_msg = '') => {
        const arr = event_msg.split(' ');
        for (let str of arr) {
            if (str.includes('OUT=')) {
                const arr2 = str.split('=');
                return String(arr2[arr2.length - 1]);
            }
        }
        return 'none';
    };
    
    const getData = (addr, isSearch = false) => {
        setLoading(true);
    
        api.get(String(addr))
        .then((response) => {
            if (response.data) {
                console.log(response.data);
                const recvData = response.data['message'];
            if (recvData === null) {
                setLogData([]);
            } else {
                if (isSearch) {
                    setLogData([]); // 검색 시 로그 데이터를 초기화
                }
                buildShowLogData(recvData, isSearch);
                console.log(logData);
                setPagination((prev) => ({
                    ...prev,
                    rowsNumber: recvData.total_rows,
                    nextPage: recvData.page_num + 1,
                    lastPage: recvData.total_page,
                }));
                setBriefData((prevData) =>
                    prevData.map((row) => {
                        if (row.id === 1) {
                            return { ...row, field: recvData.total_rows };
                        } else {
                            return row;
                        }
                    })
                );
            }
            } else {
                throw new Error('failed to obtain data');
            }
        }).catch((error) => {
            console.log(error);
        }).finally(() => {
            setLoading(false);
        });
    };

    const getProtocolInfo = async () => {
        let cmd = CvtSys.getSysSetAvailableProtoToBulkCmd('sec_log');
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }

        if (ret.data) {
            setProtocolData(ret.data);
        }
    }

    const getLogMore = () => {
        let addr = getAddrParams(pagination.nextPage);

        getData(addr);
    } 

    const onLogTopDevice = async () => {
        let addr = getAddrParamsTopDevice();
        try {
            const response = await api.get(addr);
            if (response.data) {
                console.log(response.data);
                const recvData = response.data['message'];
                if (recvData === null) {
                setTopDvcData([]);
                } else {
                setTopDvcData(recvData);
                }
            } else {
                throw new Error('failed to obtain data');
            }
        } catch (error) {
          console.log(error);
        }
    };

    const onLogchart = async () => {
        let addr = getAddrParamsLogChart();

        try {
            const response = await api.get(addr);
            if (response.data) {
                console.log(response.data);
                const recvData = response.data['message'];
                if (recvData === null) {
                    setLogChartData([]);
                    setXAxisData([]);
                    setYShow(false);
                } else {
                    buildChartData(recvData);
                }
            } else {
                throw new Error('failed to obtain data');
            }
        } catch (error) {
            console.log(error);
        }
    };

    const onExport = async () => {
        let addr = getAddrExportParams();

        try {
            const response = await api.get(addr, {
                responseType: 'blob',
            });
            if (response.data) {
                console.log(response.data);
                const blob = new Blob([response.data]);
                const fileObjectUrl = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = fileObjectUrl;
                link.style.display = 'none';

                const extractDownloadFilename = (response) => {
                    const disposition = response.headers['content-disposition'];
                    if (disposition) {
                        const matches = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
                        if (matches != null && matches[1]) {
                            return decodeURI(matches[1].replace(/['"]/g, ''));
                        }
                    }

                    // 기본 파일 이름 설정
                    const date = getCurrentDateFormatted();

                    return `security_log_${date}.xlsx`;
                };

                link.download = extractDownloadFilename(response);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(fileObjectUrl);
            } else {
                throw new Error('failed to obtain data');
            }
        } catch (error) {
            console.log(error);
            alert('Failed to obtain data');
        }
    };

    const onLogBrief = async () => {
        try {
            const response = await api.get(API_LOG_BRIEF_URL);
            if (response.data) {
                console.log(response.data);
                const recvData = response.data.message;
                setBriefData((prevData) =>
                    prevData.map((row) => {
                        if (recvData === null) {
                            if (row.id === 0 || row.id === 2) {
                                return { ...row, field: 0 };
                            }
                        } else {
                            if (row.id === 0) {
                                return { ...row, field: recvData.total_device_count };
                            } else if (row.id === 2) {
                                return { ...row, field: recvData.block_per_month };
                            }
                        }
                        return row;
                    })
                );

                console.log(briefData);
            } else {
                throw new Error('failed to obtain data');
            }
        } catch (error) {
          console.log(error);
        }
    };

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    useEffect(() => {
        onInitBrief();
        getData(getAddrParams(1));
        getProtocolInfo();
        onLogTopDevice();
        onLogchart();
        onLogBrief();
        onLogExceptData();
    }, []);

    useEffect(() => {
        if (startDay && endDay) {
            const from = startDay.startOf('day').valueOf(); // startOf('day')를 사용하여 시간 부분을 제거
            const to = endDay.startOf('day').valueOf();

            if (from > to) {
                showSnackbar('시작일이 종료일보다 늦습니다.', 'error');
                setEndDay(null); // 종료일 초기화
            } else {
                setPassSearch(true);
            }
        }
    }, [startDay, endDay]);

    return (
        <div>
            <Card style={{padding:'10px', margin:'10px'}}>
                <div style={{justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'5px', color:'#42A5F5'}}>비인가 단말 이력</div>
                    </div>
                    <hr style={{color:'#E0E0E0', marginBottom:'10px', marginTop:'10px'}}/>
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', overflowX:'auto'}}>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                            <div style={{marginRight:'70px', display:'flex', justifyContent:'left', alignItems:'center'}}>
                                <Button 
                                    variant="contained" 
                                    sx={{margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, fontSize:'13px', padding:'4px 8px', whiteSpace:'nowrap',}}
                                    onClick={refreshButton}
                                >
                                    <RefreshIcon/>&nbsp;새로고침
                                </Button>
                                <Button
                                    variant="contained"
                                    sx={{margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, fontSize:'13px', padding:'4px 8px', whiteSpace:'nowrap',cursor: passSearch ? 'pointer' : 'not-allowed',}}
                                    disabled={!passSearch}
                                    onClick={searchButton}
                                >
                                    <SearchIcon />&nbsp;검색
                                </Button>
                            </div>
                            <div>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', marginRight:'10px', height:'60px'}}>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center', marginRight:'10px'}}>
                                        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
                                            <Box sx={{ position: 'relative' }}>
                                                <DatePicker
                                                label="시작일"
                                                value={startDay}
                                                onChange={(newValue) => setStartDay(newValue)}
                                                format="YYYY-MM-DD"
                                                slots={{
                                                    actionBar: ({ onClear }) => (
                                                        <>
                                                            <div></div>
                                                            <div></div>
                                                            <div></div>
                                                            <div></div>
                                                            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0px 15px'}}>
                                                                <Button onClick={() => handleClear('start', onClear)}>삭제</Button>
                                                                <Button onClick={() => handleToday('start')}>오늘</Button>
                                                            </div>
                                                        </>
                                                    ),
                                                    day: (props) => (
                                                    <PickersDay {...props} />
                                                    )
                                                }}
                                                slotProps={{
                                                    actionBar: {
                                                    actions: ['clear']
                                                    },
                                                }}
                                                sx={{
                                                    width: "200px",
                                                    '& .MuiOutlinedInput-input': {
                                                        padding: '10px 14px',
                                                        fontSize: '14px'
                                                    },
                                                    '& .MuiInputLabel-root': {
                                                        top: '-5px',
                                                        '&.Mui-focused': {
                                                          top: '0px',
                                                        },
                                                        '&.MuiInputLabel-shrink': {
                                                          top: '0px',
                                                        },
                                                    },
                                                }}
                                                />
                                            </Box>
                                            &nbsp;~&nbsp;
                                            <Box sx={{ position: 'relative' }}>
                                                <DatePicker
                                                    label="종료일"
                                                    value={endDay}
                                                    onChange={(newValue) => setEndDay(newValue)}
                                                    format="YYYY-MM-DD"
                                                    slots={{
                                                        actionBar: ({ onClear }) => (
                                                            <>
                                                                <div></div>
                                                                <div></div>
                                                                <div></div>
                                                                <div></div>
                                                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0px 15px'}}>
                                                                    <Button onClick={() => handleClear('end', onClear)}>삭제</Button>
                                                                    <Button onClick={() => handleToday('end')}>오늘</Button>
                                                                </div>
                                                            </>
                                                        ),
                                                        day: (props) => (
                                                        <PickersDay {...props} />
                                                        )
                                                    }}
                                                    slotProps={{
                                                        actionBar: {
                                                        actions: ['clear']
                                                        },
                                                    }}
                                                    sx={{
                                                        width: "200px",
                                                        '& .MuiOutlinedInput-input': {
                                                            padding: '10px 14px',
                                                            fontSize: '14px'
                                                        },
                                                        '& .MuiInputLabel-root': {
                                                            top: '-5px',
                                                            '&.Mui-focused': {
                                                              top: '0px',
                                                            },
                                                            '&.MuiInputLabel-shrink': {
                                                              top: '0px',
                                                            },
                                                        },
                                                    }}
                                                />
                                            </Box>
                                        </LocalizationProvider>
                                    </div>
                                    <div 
                                        onDoubleClick={modalPacketOpen}
                                        style={{display:'flex', justifyContent:'left', alignItems:'center', marginRight:'10px'}}>
                                            <TextField
                                                id="outlined-basic"
                                                label="제외 패킷"
                                                variant="standard"
                                                sx={{
                                                    width: '70px',
                                                    marginLeft: '10px',
                                                    marginTop: '-5px',
                                                    '& .MuiInput-underline:before': {
                                                        borderBottom: '1px dashed rgba(0, 0, 0, 0.42)', // 비활성 상태의 점선 스타일
                                                    },
                                                    '& .MuiInput-underline:hover:before': {
                                                        borderBottom: '1px dashed rgba(0, 0, 0, 0.87)', // 호버 상태의 점선 스타일
                                                    },
                                                    '& .MuiInput-underline:after': {
                                                        borderBottom: '1px solid rgba(0, 0, 0, 0.42)', // 활성 상태의 실선 스타일
                                                    },
                                                }}
                                                value={exceptPkt}
                                                inputProps={{
                                                    readOnly: true,
                                                    style: { cursor: 'pointer', fontSize: '14px' },  // 커서 모양을 포인터로 설정
                                                }}
                                                InputLabelProps={{
                                                    shrink: true,
                                                }}
                                            />
                                            <TextField
                                                id="outlined-basic"
                                                label="제외 포트"
                                                variant="standard"
                                                sx={{
                                                    width: '200px',
                                                    marginLeft: '10px',
                                                    marginTop: '-5px',
                                                    '& .MuiInput-underline:before': {
                                                        borderBottom: '1px dashed rgba(0, 0, 0, 0.42)', // 비활성 상태의 점선 스타일
                                                    },
                                                    '& .MuiInput-underline:hover:before': {
                                                        borderBottom: '1px dashed rgba(0, 0, 0, 0.87)', // 호버 상태의 점선 스타일
                                                    },
                                                    '& .MuiInput-underline:after': {
                                                        borderBottom: '1px solid rgba(0, 0, 0, 0.42)', // 활성 상태의 실선 스타일
                                                    },
                                                }}
                                                value={exceptPort}
                                                inputProps={{
                                                    readOnly: true,
                                                    style: { cursor: 'pointer', fontSize: '14px' }, // 커서 모양을 포인터로 설정
                                                }}
                                                InputLabelProps={{
                                                    shrink: true,
                                                }}
                                            />
                                        </div>
                                    <EditPacket show={ModalPkt} onHide={() => setModalPkt(false)} onRefresh={onLogExceptData} onError={handleError}/>
                                    <div 
                                        style={{  
                                            height: '15px', 
                                            padding: '5px 0px 15px 0px', 
                                            fontSize: '14px',
                                            marginLeft: '30px',
                                            width: '70px',
                                        }}
                                    >
                                        상세 검색
                                    </div>
                                    <div 
                                        style={{ 
                                            height: '45px' 
                                        }}
                                    >
                                        <DarkBlueSwitch 
                                            {...label} 
                                            size="medium"
                                            checked={isDetailSwitch} // 스위치 상태를 checked 속성에 바인딩
                                            onChange={handleDetailSwitchChange} // 상태 변경 함수를 onChange 이벤트에 바인딩
                                        />
                                    </div>
                                </div>
                                {
                                isDetailSwitch ? 
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                        <TextField
                                                id="dvcName"
                                                label="디바이스 이름"
                                                variant="standard"
                                                value={dvcName}
                                                onChange={handleChange}
                                                sx={{
                                                    width: '180px',
                                                    marginTop:'5px',
                                                    '& .MuiInput-input' :{
                                                        fontSize: '14px'
                                                    }
                                                }}
                                                InputLabelProps={{
                                                    sx: {
                                                        fontSize: '14px',
                                                        transform: 'translate(5px, 20px) scale(0.9)', // label 위치 조정
                                                        '&.MuiInputLabel-shrink': {
                                                            transform: 'translate(0px, 5px) scale(0.75)', // label이 shrink된 상태일 때의 위치 조정
                                                            color: '#171C61', // label 색상 변경
                                                        },
                                                    },
                                                }}
                                        />
                                        <TextField
                                            id='dvcType'
                                            select
                                            variant="standard"
                                            value={dvcType}
                                            label="모델명"
                                            onChange={handleDvcChange}
                                            sx={{
                                                width: '130px',
                                                marginTop:'3px',
                                                marginLeft:'20px',
                                                '& .MuiInput-input' :{
                                                        fontSize: '14px'
                                                },
                                                '& .MuiOutlinedInput-input': {
                                                    padding: '8px',
                                                },
                                            }}
                                        >
                                        {SelectOption.SelectAllDeviceTypeOption.map((option) => (
                                            <MenuItem 
                                                sx={{
                                                    fontSize: '14px',
                                                    cursor: option.disable ? 'not-allowed' : 'pointer',
                                                }}
                                                key={option.value} 
                                                value={option.value} 
                                            >
                                                {option.label}
                                            </MenuItem>
                                        ))}
                                        </TextField>
                                        <TextField
                                            id='protocol'
                                            select
                                            variant="standard"
                                            value={protocol}
                                            label="Protocol"
                                            onChange={handleProtocolChange}
                                            sx={{
                                                width: '100px',
                                                marginTop:'3px',
                                                marginLeft:'20px',
                                                '& .MuiInput-input' :{
                                                        fontSize: '14px'
                                                },
                                                '& .MuiOutlinedInput-input': {
                                                    padding: '8px'
                                                }
                                            }}
                                        >
                                        {[...ProtocolData].sort((a, b) => {
                                            if (a.proto_num === 255) return -1; // ANY를 맨 앞으로
                                            if (b.proto_num === 255) return 1;
                                            return a.proto_num - b.proto_num; // 나머지는 proto_num 순서대로
                                        }).map((option) => (
                                            <MenuItem sx={{
                                                fontSize: '14px',
                                            }} key={option.proto_num} value={option.proto_num}
                                            >
                                                {option.name === 'ANY' ? '전체' : option.name}
                                            </MenuItem>
                                        ))}
                                        </TextField>
                                        <TextField
                                            id="srcIP"
                                            label="SRC IP"
                                            variant="standard"
                                            value={srcIP}
                                            onChange={handleChange}
                                            sx={{
                                                top: '1px',
                                                width: '130px',
                                                marginTop:'5px',
                                                marginLeft:'20px',
                                                '& .MuiInput-input' :{
                                                    fontSize: '14px'
                                                }
                                            }}
                                            InputLabelProps={{
                                                fontSize: '14px',
                                                sx: {
                                                    transform: 'translate(5px, 20px) scale(0.9)', // label 위치 조정
                                                    '&.MuiInputLabel-shrink': {
                                                        transform: 'translate(0px, 5px) scale(0.75)', // label이 shrink된 상태일 때의 위치 조정
                                                        color: '#171C61', // label 색상 변경
                                                    },
                                                },
                                            }}
                                        />
                                        <TextField
                                            id="srcPort"
                                            label="SRC PORT"
                                            variant="standard"
                                            value={srcPort}
                                            onChange={handleChange}
                                            sx={{
                                                top: '1px',
                                                width: '80px',
                                                marginTop:'5px',
                                                marginLeft:'20px',
                                                '& .MuiInput-input' :{
                                                    fontSize: '14px'
                                                }
                                            }}
                                            InputLabelProps={{
                                                fontSize: '14px',
                                                sx: {
                                                    transform: 'translate(5px, 20px) scale(0.9)', // label 위치 조정
                                                    '&.MuiInputLabel-shrink': {
                                                        transform: 'translate(0px, 5px) scale(0.75)', // label이 shrink된 상태일 때의 위치 조정
                                                        color: '#171C61', // label 색상 변경
                                                    },
                                                },
                                            }}
                                        />
                                        <TextField
                                            id="dstIP"
                                            label="DST IP"
                                            variant="standard"
                                            value={dstIP}
                                            onChange={handleChange}
                                            sx={{
                                                top: '1px',
                                                width: '130px',
                                                marginTop:'5px',
                                                marginLeft:'20px',
                                                '& .MuiInput-input' :{
                                                    fontSize: '14px'
                                                }
                                            }}
                                            InputLabelProps={{
                                                fontSize: '14px',
                                                sx: {
                                                    transform: 'translate(5px, 20px) scale(0.9)', // label 위치 조정
                                                    '&.MuiInputLabel-shrink': {
                                                        transform: 'translate(0px, 5px) scale(0.75)', // label이 shrink된 상태일 때의 위치 조정
                                                        color: '#171C61', // label 색상 변경
                                                    },
                                                },
                                            }} 
                                        />
                                        <TextField
                                            id="dstPort"
                                            label="DST PORT"
                                            variant="standard"
                                            value={dstPort}
                                            onChange={handleChange}
                                            sx={{
                                                top: '1px',
                                                width: '80px',
                                                marginTop:'5px',
                                                marginLeft:'20px',
                                                '& .MuiInput-input' :{
                                                    fontSize: '14px'
                                                }
                                            }}
                                            InputLabelProps={{
                                                fontSize: '14px',
                                                sx: {
                                                    transform: 'translate(5px, 20px) scale(0.9)', // label 위치 조정
                                                    '&.MuiInputLabel-shrink': {
                                                        transform: 'translate(0px, 5px) scale(0.75)', // label이 shrink된 상태일 때의 위치 조정
                                                        color: '#171C61', // label 색상 변경
                                                    },
                                                },
                                            }}
                                        />
                                    </div> : null
                                }
                            </div>
                        </div>
                        {
                            userPerm && (
                                <div>
                                    <Button variant="contained"
                                        sx={{marginRight:'5px', color:'#303F9F', background:'#FFFFFF', '&:hover': { backgroundColor: '#ECEDF5'}, fontSize:'13px', padding:'4px 8px', whiteSpace:'nowrap',}}
                                        onClick={onExport}
                                    >
                                        <GetAppIcon sx={{maxHeight:'50px'}}/>&nbsp;Export
                                    </Button>
                                </div>
                            )
                        }
                    </div>

                    <hr style={{color:'#E0E0E0', marginBottom:'10px', marginTop:'10px'}}/>

                    <div 
                        style={{display:'flex', justifyContent:'space-between', alignItems:'top',
                            width: 'auto',
                        }}
                    >
                        {/* Summary */}
                        <Card
                            onMouseLeave={handleSummaryMouseLeave} 
                            sx={{ width: '22%', height: '100%', backgroundColor: 'white' }}
                        >
                            <CardContent sx={{ padding: 0, '&:last-child': { paddingBottom: 0 }}}>
                                <div style={{ fontSize: '15px', padding: '5px', color: 'white', fontWeight: 500, height: '20px', display: 'flex', alignItems: 'center', backgroundColor: '#3F51B5' }}>
                                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', width: '100%', height: 'auto' }}>Summary</div>
                                </div>

                                <List sx={{ padding: 0 }}>
                                    <ListItem 
                                        key='0' 
                                        onMouseEnter={() => handleSummaryMouseEnter(0)} 
                                        onMouseLeave={handleSummaryMouseLeave}  // 마우스 나가면 색상 초기화
                                        sx={{ 
                                            height: '30px', 
                                            borderBottom: '1px solid #E0E0E0', 
                                            transition: 'background-color 0.2s ease-in-out', // 트랜지션 속도 추가
                                            backgroundColor: summaryHoverIndex === 0 ? '#f0f0f0' : 'inherit'
                                        }}
                                    >
                                        <ListItemText primary="전체 장비수" sx={{ width: '200px', padding: '5px 10px' }} primaryTypographyProps={{ fontSize: '14px' }}/>
                                        <ListItemText primary={briefData.length > 0 ? briefData[0].field : 'Loading...'} sx={{ width: '100px', padding: '5px 10px', borderLeft: '1px solid #E0E0E0'}} primaryTypographyProps={{ fontSize: '14px' }} />
                                    </ListItem>

                                    <ListItem 
                                        key='1' 
                                        onMouseEnter={() => handleSummaryMouseEnter(1)} 
                                        onMouseLeave={handleSummaryMouseLeave}  // 마우스 나가면 색상 초기화
                                        sx={{ 
                                            height: '30px', 
                                            borderBottom: '1px solid #E0E0E0', 
                                            transition: 'background-color 0.2s ease-in-out', // 트랜지션 속도 추가
                                            backgroundColor: summaryHoverIndex === 1 ? '#f0f0f0' : 'inherit'
                                        }}
                                    >
                                        <ListItemText primary="차단수" sx={{ width: '200px', padding: '5px 10px' }} primaryTypographyProps={{ fontSize: '14px' }}/>
                                        <ListItemText primary={briefData.length > 0 ? briefData[1].field : 'Loading...'} sx={{ width: '100px', padding: '5px 10px', borderLeft: '1px solid #E0E0E0'}} primaryTypographyProps={{ fontSize: '14px' }} />
                                    </ListItem>

                                    <ListItem 
                                        key='2' 
                                        onMouseEnter={() => handleSummaryMouseEnter(2)} 
                                        onMouseLeave={handleSummaryMouseLeave}  // 마우스 나가면 색상 초기화
                                        sx={{ 
                                            height: '30px', 
                                            borderBottom: '1px solid #E0E0E0', 
                                            transition: 'background-color 0.2s ease-in-out', // 트랜지션 속도 추가
                                            backgroundColor: summaryHoverIndex === 2 ? '#f0f0f0' : 'inherit'
                                        }}
                                    >
                                        <ListItemText primary={`${month}월`} sx={{ width: '200px', padding: '5px 10px' }} primaryTypographyProps={{ fontSize: '14px' }}/>
                                        <ListItemText primary={briefData.length > 0 ? briefData[2].field : 'Loading...'} sx={{ width: '100px', padding: '5px 10px', borderLeft: '1px solid #E0E0E0'}} primaryTypographyProps={{ fontSize: '14px' }}/>
                                    </ListItem>
                                </List>
                            </CardContent>
                        </Card>
                        
                         {/* Top Device */}
                        <Card 
                            onMouseLeave={handleTopDeviceMouseLeave}
                            style={{ height: topDvcData.length > 0 ? '120px' : '30px', width: '25%', backgroundColor: 'white' }}
                        >
                            <div style={{ fontSize: '15px', padding: '5px', color: 'white', fontWeight: 500, height: '20px', display: 'flex', alignItems: 'center', backgroundColor: '#3F51B5' }}>
                                <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', width: 'auto', whiteSpace: 'nowrap' }}>Top Device ({startDay ? startDay.format('YYYY-MM-DD') : ''} ~ {endDay ? endDay.format('YYYY-MM-DD') : ''})</div>
                            </div>
                            {
                                topDvcData.map((row, index) => (
                                    <React.Fragment key={row.dvc_id}>
                                    <CustomTooltip 
                                        title={row.dvc_id.substring(0, 12)} 
                                        placement="bottom"
                                        PopperProps={{
                                            modifiers: [
                                                {
                                                name: 'offset',
                                                options: {
                                                    offset: [-100, -15], // 수평 방향으로는 0, 수직 방향으로는 -10 조정
                                                },
                                                },
                                            ],
                                        }}
                                        enterDelay={0} // 마우스 진입시 딜레이를 없앰
                                        leaveDelay={0} // 마우스 나갈 때 딜레이를 없앰
                                        disableInteractive
                                    >
                                        <div 
                                            key={index} 
                                            onMouseEnter={() => handleTopDeviceMouseEnter(index)}
                                            style={{ 
                                                display: 'flex', 
                                                justifyContent: 'left', 
                                                alignItems: 'center', 
                                                height: '29px', 
                                                borderBottom: '1px solid #E0E0E0',
                                                backgroundColor: topDeviceHoverIndex === index ? '#f0f0f0' : 'inherit',
                                                transition: 'background-color 0.15s ease-in-out' // 트랜지션 추가
                                            }}
                                            >
                                            <div style={{ fontSize: '14px', color: 'inherit', width: '300px', padding: '5px 10px' }}>
                                                {row.dvc_nm}
                                            </div>
                                            <div style={{ fontSize: '14px', color: 'inherit', width: '150px', padding: '5px 10px', borderLeft: '1px solid #E0E0E0' }}>
                                                {row.cnt}
                                            </div>
                                        </div>
                                    </CustomTooltip>
                                    </React.Fragment>
                                ))
                            }
                        </Card>

                        {/*비인가 로그 정보*/}
                        <Card style={{height:'auto', width: '50%', backgroundColor: 'white' }}>
                            <div style={{ fontSize: '15px', padding: '5px', color: 'white', fontWeight: 500, height: '20px', display: 'flex', alignItems: 'center', backgroundColor: '#3F51B5' }}>
                                <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', width: '100%' }}>비인가 로그 정보</div>
                            </div>

                            <div>
                                {yShow ? (
                                    <LineChart
                                        xAxis={[{ scaleType: 'point', data: xAxisData }]} // 수정: 배열로 전달
                                        //yAxis={[{ label: '차단수' }]}
                                        series={logChartData.map((series) => ({
                                            data: series.data,
                                            label: series.label,
                                            valueFormatter: (value) => (value == null ? 'NaN' : value.toString()),
                                        }))}
                                        colors={['#008FFB', '#00E396', '#FEB019', '#FF4560', '#775DD0']}  // 색상 설정
                                        {...otherChartSetting}
                                    />
                                ) : (
                                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '90px', fontSize:'14px' }}>
                                        <WarningIcon /> &nbsp;&nbsp;No data available
                                    </div>
                                )}
                            </div>
                        </Card>
                    </div>

                    <hr style={{color:'#E0E0E0', marginBottom:'10px', marginTop:'10px'}}/>
                    
                    <div>
                        <div style={{fontSize:'15px', backgroundColor:'#3F51B5', color:'white', padding:'5px 10px', fontWeight:500, 
                        borderTopLeftRadius: '4px',
                        borderTopRightRadius: '4px'
                        }}>로그 목록</div>
                        <TableContainer 
                            ref={tableContainerRef} 
                            component={Paper} 
                            sx={{maxHeight:360}}
                            onScroll={handleScroll}
                        >
                            <Table sx={{ minWidth: 650}} stickyHeader aria-label="sticky table"
                            onMouseLeave={handleMouseLeave}
                            >
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{fontWeight:'bold', padding:'5px 16px'}}>#</TableCell>
                                        <TableCell align="left" sx={{padding:'5px 16px',fontSize:'13px', whiteSpace:'nowrap'}}>날짜</TableCell>
                                        <TableCell align="left" sx={{padding:'5px 16px',fontSize:'13px', whiteSpace:'nowrap'}}>이름</TableCell>
                                        <TableCell align="left" sx={{padding:'5px 16px',fontSize:'13px', whiteSpace:'nowrap'}}>모델명</TableCell>
                                        <TableCell align="left" sx={{padding:'5px 16px',fontSize:'13px', whiteSpace:'nowrap'}}>Protocol</TableCell>
                                        <TableCell align="left" sx={{padding:'5px 16px',fontSize:'13px', whiteSpace:'nowrap'}}>SRC&nbsp;IP</TableCell>
                                        <TableCell align="left" sx={{padding:'5px 16px',fontSize:'13px', whiteSpace:'nowrap'}}>SRC&nbsp;PORT</TableCell>
                                        <TableCell align="left" sx={{padding:'5px 16px',fontSize:'13px', whiteSpace:'nowrap'}}>SRC&nbsp;MAC</TableCell>
                                        <TableCell align="left" sx={{padding:'5px 16px',fontSize:'13px', whiteSpace:'nowrap'}}>DST&nbsp;IP</TableCell>
                                        <TableCell align="left" sx={{padding:'5px 16px',fontSize:'13px', whiteSpace:'nowrap'}}>DST&nbsp;PORT</TableCell>
                                        <TableCell align="left" sx={{padding:'5px 16px',fontSize:'13px', whiteSpace:'nowrap'}}>DST&nbsp;MAC</TableCell>
                                        <TableCell align="left" sx={{padding:'5px 16px',fontSize:'13px', whiteSpace:'nowrap'}}>ACTION</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                {logData.length > 0 ? (
                                    logData.map((child, index) => (
                                        <React.Fragment key={child.id || index}>
                                            <CustomTooltip2 
                                                enterDelay={0} // 툴팁이 더 빠르게 나타나도록 설정
                                                leaveDelay={0} // 툴팁이 더 빠르게 사라지도록 설정
                                                title={child.msg} 
                                                placement="bottom"
                                                PopperProps={{
                                                    modifiers: [
                                                        {
                                                        name: 'offset',
                                                        options: {
                                                            offset: [0, -15], // 수평 방향으로는 0, 수직 방향으로는 -10 조정
                                                        },
                                                        },
                                                    ],
                                                }}
                                            >
                                                <TableRow
                                                    hover
                                                    onMouseEnter={() => handleMouseEnter(index)}
                                                    sx={{
                                                        '&:last-child td, &:last-child th': { border: 0 } 
                                                    }}
                                                >
                                                    <TableCell sx={{paddingTop:'5px', paddingBottom:'5px',fontSize:'13px', whiteSpace:'nowrap'}} component="th" scope="row">
                                                        {index + 1}
                                                    </TableCell>
                                                    <TableCell sx={{paddingTop:'5px', paddingBottom:'5px',fontSize:'13px', whiteSpace:'nowrap'}} align="left">{child.date}</TableCell>
                                                    <TableCell sx={{paddingTop:'5px', paddingBottom:'5px',fontSize:'13px', whiteSpace:'nowrap'}} align="left">{child.dvc_nm}</TableCell>
                                                    <TableCell sx={{paddingTop:'5px', paddingBottom:'5px',fontSize:'13px', whiteSpace:'nowrap'}} align="left">{child.dvc_type}</TableCell>
                                                    <TableCell sx={{paddingTop:'5px', paddingBottom:'5px',fontSize:'13px', whiteSpace:'nowrap'}} align="left">{child.protocol}</TableCell>
                                                    <TableCell sx={{paddingTop:'5px', paddingBottom:'5px',fontSize:'13px', whiteSpace:'nowrap'}} align="left">{child.src_ip}</TableCell>
                                                    <TableCell sx={{paddingTop:'5px', paddingBottom:'5px',fontSize:'13px', whiteSpace:'nowrap'}} align="left">{child.src_port}</TableCell>
                                                    <TableCell sx={{paddingTop:'5px', paddingBottom:'5px',fontSize:'13px', whiteSpace:'nowrap'}} align="left">{child.src_mac}</TableCell>
                                                    <TableCell sx={{paddingTop:'5px', paddingBottom:'5px',fontSize:'13px', whiteSpace:'nowrap'}} align="left">{child.dst_ip}</TableCell>
                                                    <TableCell sx={{paddingTop:'5px', paddingBottom:'5px',fontSize:'13px', whiteSpace:'nowrap'}} align="left">{child.dst_port}</TableCell>
                                                    <TableCell sx={{paddingTop:'5px', paddingBottom:'5px',fontSize:'13px', whiteSpace:'nowrap'}} align="left">{child.dst_mac}</TableCell>
                                                    <TableCell sx={{paddingTop:'5px', paddingBottom:'5px',fontSize:'13px', whiteSpace:'nowrap'}} align="left">{child.action}</TableCell>
                                                </TableRow>
                                            </CustomTooltip2>
                                        </React.Fragment>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={12} align="center">
                                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize:'14px'}}>
                                                <WarningIcon /> &nbsp;&nbsp;No data available
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <div style={{display:"flex", justifyContent:'right', alignItems:'center', margin:'5px 5px', fontSize:'14px'}}>1-{logData.length}&nbsp;of&nbsp;{pagination.rowsNumber}</div>
                    </div>
                </div>
            </Card>
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
        </div>
    );
};

export default LogManage;