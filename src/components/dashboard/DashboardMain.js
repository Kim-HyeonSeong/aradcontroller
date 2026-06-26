import { Box, Card, CardActions, CardContent,Divider, Grid2, Paper, Popover, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, tooltipClasses, Typography } from '@mui/material';
import { getDvcTpToStr } from '../../commons/ConvertValStr';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import IconButton from '@mui/material/IconButton';
import ComputerOutlinedIcon from '@mui/icons-material/ComputerOutlined';
import DeveloperBoardOutlinedIcon from '@mui/icons-material/DeveloperBoardOutlined';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import CachedIcon from '@mui/icons-material/Cached';
import { api } from '../../api/Axios';
import * as CvtDashboardCmd from '../../components/bulk_cmd/convert/dashboard/ConvertDashboardCmd';
import * as CvtDvcgCmd from '../../components/bulk_cmd/convert/device/ConvertDeviceGroupCmd';
import * as CstDef from '../../commons/CstDef';
import { applyCmd } from '../bulk_cmd/api/ApplyCmdList';
import SGWBrief from './SGWBrief';
import PGWBrief from './PGWBrief';
import PGWGBrief from './PGWGBrief';
import SesstionError from '../cards/SesstionError';

const API_SYS_URL = '/api/v1/settings';

const CustomTooltip = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} />
    ))(({ theme }) => ({
        [`& .${tooltipClasses.arrow}`]: {
        color: theme.palette.common.white,
        },
        [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: '#3F51B5',
        width: 'auto', // 자동 크기 조절 (필요 시 고정 너비로 변경 가능)
        maxWidth: '1200px', // 최대 너비 설정 (필요 시 삭제 가능)
        whiteSpace: 'nowrap', // 텍스트 줄바꿈 허용
        },
}));

const ExpandMore = styled((props) => {
    const { expand, ...other } = props;
    return <IconButton {...other} />;
    })(({ theme }) => ({
        marginLeft: 'auto',
        padding:'0 8px',
        transition: theme.transitions.create('transform', {
        duration: theme.transitions.duration.shortest,
        }),
        variants: [
        {
            props: ({ expand }) => !expand,
            style: {
            transform: 'rotate(0deg)',
            },
        },
        {
            props: ({ expand }) => !!expand,
            style: {
            transform: 'rotate(180deg)',
            },
        },
        ],
    }));

const DashboardMain = () => {
    const [showDropdownSGW, setShowDropdownSGW] = useState(false);
    const [showDropdownPGW, setShowDropdownPGW] = useState(false);
    const [showDropdownAGENT, setShowDropdownAGENT] = useState(false);
    const [modalShowSGW, setModalShowSGW] = useState(false);
    const [modalShowPGW, setModalShowPGW] = useState(false);
    const [modalShowPGWGr, setModalShowPGWGr] = useState(false);

    const [SGWAllBriefData, setSGWAllBriefData] = useState([]); // SGW 전체 요약 정보를 저장할 상태
    const [PGWAllBriefData, setPGWAllBriefData] = useState([]); // PGW 전체 요약 정보를 저장할 상태
    //const [AGENTAllBriefData, setAGENTAllBriefData] = useState([]); // AGENT 전체 요약 정보를 저장할 상태
    const [PGWGAllBriefData, setPGWGAllBriefData] = useState([]); // PGW 그룹 전체 요약 정보를 저장할 상태
    const [pgwGroupAll, setPgwGroupAll] = useState([]); // 전체 그룹 정보
    const [selectedGroupId, setSelectedGroupId] = useState(null); // 선택된 그룹 ID를 저장하기 위한 상태
    
    // eslint-disable-next-line no-unused-vars
    const [hoveredChildId, setHoveredChildId] = useState(null); // 마우스 오버된 child의 id를 저장하기 위한 상태

    const [LogMonitorInterval, setLogMonitorInterval] = useState(null); // 로그 모니터링을 위한 인터벌 시간을 저장하기 위한 상태
    const [DashboardMonitorInterval, setDashboardMonitorInterval] = useState(null); // 대시보드 모니터링을 위한 인터벌 시간을 저장하기 위한 상태
    
    //axios로 로그 데이터 가져오기
    // 로그 데이터를 저장할 상태
    const [LogData, setLogData] = useState([]); 
    const [pagination, setPagination] = useState({
        rowsNumber: 0,
        nextPage: 1,
        lastPage: 1,
      });
    const pageSize = 50; // 한 페이지당 로그 개수

    const [isLoading, setIsLoading] = useState(false); // 데이터 로딩 중 여부를 저장할 상태

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const scrollContainerRef = useRef(null);  // 스크롤 컨테이너를 위한 ref 생성

    const openSGW = Boolean(showDropdownSGW);
    const openPGW = Boolean(showDropdownPGW);
    const openAgent = Boolean(showDropdownAGENT);

    //토글 관련 함수
    const toggleDropdownSGW = (event) => {
        setShowDropdownSGW(showDropdownSGW ? null : event.currentTarget);
    };

    const handleCloseSGW = () => {
        setShowDropdownSGW(null); // Popover 닫기
    };

    const toggleDropdownPGW = (event) => {
        setShowDropdownPGW(showDropdownPGW ? null : event.currentTarget);
    };

    const handleClosePGW = () => {
        setShowDropdownPGW(null); // Popover 닫기
    };

    const toggleDropdownAGENT = (event) => {
        setShowDropdownAGENT(showDropdownAGENT ? null : event.currentTarget);
    };

    const handleCloseAGENT = () => {
        setShowDropdownAGENT(null); // Popover 닫기
    };

    const getSystime = async() => {
        try{
            const response = await api.get(API_SYS_URL+'/');
            //console.log(response.data);
            if(response.data){
                setDashboardMonitorInterval(response.data.message.dashboard_monitoring_interval);
                setLogMonitorInterval(response.data.message.log_monitoring_interval);
            }
        }
        catch(error){
            console.error("데이터를 불러오는데 실패했습니다.", error);
        }
    }

    useEffect(() => {
        getSystime();
    }
    , []);

    // useEffect(() => {
    //     if (DashboardMonitorInterval && LogMonitorInterval) {
    //         console.log('DashboardMonitorInterval : ', DashboardMonitorInterval);
    //         console.log('LogMonitorInterval : ', LogMonitorInterval);
    //     }
    // }, [DashboardMonitorInterval, LogMonitorInterval]);


    //SGW 전체 상태 정보 가져오기
    const getSGWAllBrief = async () => {
        let cmd = CvtDashboardCmd.getDashboardBriefToBulkCmd('SGW', null);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.message);
            return;
        }

        if (ret.data == null) {
            setSGWAllBriefData([]);
        } else {
            setSGWAllBriefData(ret.data);
        }
    }

    //PGW 전체 상태 정보 가져오기
    const getPGWAllBrief = async () => {
        let cmd = CvtDashboardCmd.getDashboardBriefToBulkCmd('DVC', null);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.message);
            return;
        }

        if (ret.data == null) {
            setPGWAllBriefData([]);
        } else {
             // 데이터를 복사한 후 tunnel_info 수정
             const updatedData = {
                ...ret.data,
                tunnel_info: {
                    ...ret.data.tunnel_info,
                    up_count: 0,
                    down_count: 0,
                },
            };

            setPGWAllBriefData(updatedData);
        }
    }

    const getAGENTAllBrief = async () => {
        let cmd = CvtDashboardCmd.getDashboardBriefToBulkCmd('AGENT', null);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.message);
            return;
        }
    }

    // PGW 그룹 전체 상태를 가져오는 함수
    const getPgwGroupStatus = async () => {
        await getAllPgwGroup();
    };

    // PGW 그룹 전체 정보를 가져오는 함수
    const getAllPgwGroup = async () => {
        let cmd = CvtDvcgCmd.getDvcgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        // setPgwGroupAll(ret.data);
        buildPgwGroupBrief(ret.data);
    };

    const buildPgwGroupBrief = (pgwGroupData) => {
        const tempBrief = [];
    
        if (pgwGroupData.length === 0) {
            return;
        } else {
            pgwGroupData.forEach(lv1 => {
                lv1.children.forEach(lv2 => {
                    tempBrief.push({
                        group: lv2,
                        lv: 2,
                    });
                });
            });
        }

        setPgwGroupAll(tempBrief);
        buildPgwGroupStatusBrief(tempBrief);
    };

    // 그룹별 상태 브리프를 빌드하는 함수
    const buildPgwGroupStatusBrief = async (groupBrief) => {
        const briefDummy = []; // 결과를 저장할 배열

        for (const item of groupBrief) {
            // 특정 그룹의 상태 정보를 가져옴 (지역 변수로 상태 관리)
            const statusBrief = await getPgwGroupBrief(item.group.id); 

            if (!statusBrief) continue; // 상태 정보가 없는 경우 건너뜀

            // 그룹 상태를 결정
            let grp_sts = 0;
            if (statusBrief.enable_brief?.enable_count === 0) {
                grp_sts = 4; // Disabled
            } else if (statusBrief.status_info?.off_count > 0) {
                grp_sts = 3; // Critical
            } else if (statusBrief.alive_info?.down_count > 0) {
                grp_sts = 2; // Major
            } else if (statusBrief.tunnel_info?.down_count > 0) {
                grp_sts = 2; // Major
            } else if (statusBrief.idevice_alive_info?.down_count > 0) {
                grp_sts = 1; // Minor
            } else {
                grp_sts = 0; // Normal
            }

            // 상태 브리프 데이터를 배열에 추가
            briefDummy.push({
                id: item.group.id,
                label: String(item.group.label),
                parent_id: item.group.parent_id,
                grp_sts: grp_sts,
                all_count: statusBrief.enable_brief?.sum || 0,
                enable_count: statusBrief.enable_brief?.enable_count || 0,
            });
        }

        // 상태 브리프 데이터를 최종 상태로 저장
        setPGWGAllBriefData(briefDummy);
    };

    // 특정 그룹의 상태 정보를 가져오는 함수
    const getPgwGroupBrief = async (id) => {
        let cmd = CvtDashboardCmd.getDashboardBriefToBulkCmd('DVCG', id);
        let ret = await applyCmd(cmd);
        
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        // console.log('getPgwGroupBrief : ', ret);

        let statusBrief = ret.data || {};
        statusBrief.tunnel_info = { ...statusBrief.tunnel_info, up_count: 0, down_count: 0 }; // TEMP 설정
        return statusBrief; // 상태 정보를 반환
    };

    // useEffect(() => {
    //     //getSGWAllBrief();
    //     //getPGWAllBrief();
    //     getPgwGroupStatus();
    // }, []);

     // 대시보드 데이터를 가져오는 함수
    const getDashboardBrief = async () => {
        await getSGWAllBrief();
        await getPGWAllBrief();
        await getPgwGroupStatus();
    };

    useEffect(() => {
        if (DashboardMonitorInterval) {
            getDashboardBrief();  // 대시보드 데이터를 처음으로 가져옵니다.
    
            // 정의된 시간 간격마다 대시보드 데이터를 새로고침합니다.
            const intervalId = setInterval(() => {
                getDashboardBrief();
            }, DashboardMonitorInterval * 1000); // 밀리초 단위로 변환
    
            // 컴포넌트가 언마운트될 때 인터벌을 정리합니다.
            return () => clearInterval(intervalId);
        }
    }, [DashboardMonitorInterval]); // 종속성 배열에 상태 변수 포함

    useEffect(() => {
        if (LogMonitorInterval) {
            handleRefreshClick();  // 초기 로그 데이터 가져오기
    
            // 정의된 시간 간격마다 로그 데이터를 새로고침합니다.
            const intervalId = setInterval(() => {
                handleRefreshClick();
            }, LogMonitorInterval * 1000); // 밀리초 단위로 변환
    
            // 컴포넌트가 언마운트될 때 인터벌을 정리합니다.
            return () => clearInterval(intervalId);
        }
    }, [LogMonitorInterval]); // 종속성 배열에 상태 변수 포함

    //로그 데이터 가져오기
    // 주소와 파라미터를 생성하는 함수
    const getAddrParams = (page) => {
        return `/api/v1/history/security_log?page_num=${page}&page_size=${pageSize}`;
    };

    const getLogData = useCallback(async (page, refresh = false) => {
        setIsLoading(true); // 데이터 로딩 시작
        const addr = getAddrParams(page);
    
        // 딜레이를 추가하기 위해 Promise와 setTimeout을 사용합니다.
        await new Promise(resolve => setTimeout(resolve, 1000));
    
        try {
            const response = await api.get(addr);
            if (response.data) {
                var recvData = response.data['message'];
                //console.log(recvData); // 가져온 데이터를 콘솔에 출력
                if (recvData === null) {
                    setLogData([]);
                } else {
                    if (refresh) {
                        setLogData(recvData.security_log); // 새로고침 시 기존 데이터 대체
                        if (scrollContainerRef.current) {
                            scrollContainerRef.current.scrollTop = 0;  // 스크롤 위치를 상단으로 조정
                        }
                    } else {
                        setLogData(prevData => [...prevData, ...recvData.security_log]); // 데이터 추가
                    }
    
                    // 페이지네이션과 스크롤을 위한 상태 업데이트
                    setPagination({
                        rowsNumber: recvData.total_rows,
                        nextPage: recvData.page_num + 1,
                        lastPage: recvData.total_page,
                    });
                }
            } else {
                throw new Error('failed to obtain data');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false); // 데이터 로딩 종료
        }
    }, [setLogData, setPagination]);

    const handleRefreshClick = () => {
        getLogData(1, true); // 첫 페이지의 로그 데이터를 다시 가져오며, 이전 데이터는 지웁니다.
    };

    function getEventMsgToMac(event_msg, type = 'src') {
        if (typeof event_msg !== 'string') {
            console.error('Invalid event_msg:', event_msg);
            return 'none';  // 혹은 다른 적절한 처리
        }
        const arr = event_msg.split(' ');
        for (let str of arr) {
          if (str.includes('MAC=')) {
            return type === 'src' ? String(str.slice(22, 39)) : String(str.slice(4, 21));
          }
        }
        return 'none';
    }

    const handleScroll = async () => {
        const { scrollTop, clientHeight, scrollHeight } = scrollContainerRef.current;
        // 페이지 끝에 도달했는지 확인
        if (scrollHeight - scrollTop <= clientHeight + 10) {
            // 데이터 로딩 중이거나 마지막 페이지에 도달한 경우 로드하지 않습니다.
            if (!isLoading && pagination.nextPage <= pagination.lastPage) {
                // 데이터를 비동기적으로 가져오기
                await getLogData(pagination.nextPage);
                // 데이터 로드 후 스크롤을 맨 위로 이동
                if (scrollContainerRef.current) {
                    scrollContainerRef.current.scrollTop = 0;
                }
            }
        }
    }
    

    return (
        <div 
            style={{ 
                width: '100%', 
                display: 'flex', // Flexbox를 사용하여 세로 레이아웃 설정
                flexDirection: 'column' 
            }}
        >
            <div style={{ 
                height: '50%', // 상위 영역의 50% 높이
                overflowY: 'auto' // 높이를 초과할 경우 스크롤 적용
            }}>
                <Grid2 container spacing={2} style={{ position: 'relative', padding:'20px'}}>
                    <Grid2 
                        xs={12} 
                        md={12}
                        lg={4}
                        style={{ 
                            position: 'relative',
                            flexGrow: 1 // flex-grow 속성을 사용하여 grow 효과 적용
                    }}>
                        <Card 
                            sx={{ color: 'white', 
                                backgroundColor: '#343A40', 
                                width: '100%', 
                                boxSizing: 'border-box' }}
                            onDoubleClick={() => setModalShowSGW(true)}
                        >
                            <CardContent sx={{ padding:'16px', paddingBottom:'0px'}}>
                                <Typography 
                                    gutterBottom 
                                    variant="h5" 
                                    component="div" 
                                    style={{ display: 'flex', alignItems: 'center', fontSize:'30px', width:'100%' }} // Flexbox 스타일 추가
                                >
                                    <StorageOutlinedIcon style={{ marginRight: 8, fontSize: 60,
                                        color: SGWAllBriefData?.enable_brief?.enable_count === 0
                                            ? 'gray'
                                            : SGWAllBriefData?.alive_info?.down_count !== 0
                                            ? '#D50000'
                                            : '#03C75A',  }} /> {/* 아이콘과 텍스트 간의 간격 조절 */}
                                    <Typography 
                                        component="div"
                                        sx={{fontSize:'30px', minWidth:'105px'}}
                                    >
                                            SGW
                                    </Typography>
                                    <Typography 
                                        component="div" 
                                        style={{ 
                                            display: 'flex', 
                                            flexDirection: 'column', 
                                            alignItems: 'center', 
                                            marginLeft: 'auto', 
                                            fontSize: '14px', 
                                            fontWeight: 'bold', 
                                            color: '#E0E0E0' 
                                        }}
                                    >
                                        Total
                                        <Typography component="span" style={{ marginLeft: '5px', color:'#E0E0E0', fontSize:'30px', fontWeight:'bold' }}>
                                            {SGWAllBriefData?.enable_brief?.sum}
                                        </Typography>
                                    </Typography>
                                </Typography>
                                <Divider />
                            </CardContent>
                            <CardActions sx={{display:'flex', justifyContent:'right', alignItems:'center', paddingTop:'0px'}}>
                                <ExpandMore
                                    expand={showDropdownSGW}
                                    onClick={toggleDropdownSGW}
                                    aria-expanded={showDropdownSGW}
                                    aria-label="show more"
                                >
                                    <ArrowDropDownIcon sx={{color:'white'}}/>
                                </ExpandMore>
                            </CardActions>
                            <Popover
                                open={openSGW}
                                anchorEl={showDropdownSGW}
                                onClose={handleCloseSGW}
                                anchorOrigin={{
                                    vertical: 'bottom',
                                    horizontal: 'right',
                                }}
                                transformOrigin={{
                                    vertical: 'top',
                                    horizontal: 'right',
                                }}
                            >
                                <CardContent sx={{ padding: '0px', paddingBottom:'0px !important',  width:'300px', backgroundColor:'#343A40'}}>
                                    <Typography variant="body2" component='div' color="text.secondary">
                                        <div style={{ padding: '4px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color:'white'}}>
                                            <div style={{width:'50%', color:'#E0E0E0', fontWeight:'bold'}}>활성 현황</div>
                                            <div style={{width:'50%', color:'#E0E0E0'}}>
                                                <div>활성 : {SGWAllBriefData?.enable_brief?.enable_count}</div>
                                                <div>비활성 : {SGWAllBriefData?.enable_brief?.disable_count}</div>
                                            </div>
                                        </div>
                                        <Divider />
                                        <div style={{ padding: '4px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color:'white'}}>
                                            <div style={{width:'50%', color:'#E0E0E0', fontWeight:'bold'}}>단말 통신 현황</div>
                                            <div style={{width:'50%', color:'#E0E0E0'}}>
                                                <div>ON : {SGWAllBriefData?.alive_info?.up_count}</div>
                                                <div>OFF : {SGWAllBriefData?.alive_info?.down_count}</div>
                                            </div>
                                        </div>
                                        <Divider />
                                        <div style={{ padding: '4px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color:'white'}}>
                                            <div style={{width:'50%', color:'#E0E0E0', fontWeight:'bold'}}>단말 서비스 현황</div>
                                            <div style={{width:'50%', color:'#E0E0E0'}}>
                                                <div>UP : {SGWAllBriefData?.status_info?.on_count}</div>
                                                <div>DOWN : {SGWAllBriefData?.status_info?.off_count}</div>
                                            </div>
                                        </div>
                                    </Typography>
                                </CardContent>
                            </Popover>
                        </Card>
                        <SGWBrief show={modalShowSGW} onHide={() => setModalShowSGW(false)} sgwBrief={SGWAllBriefData}/>
                    </Grid2>
                    <Grid2 
                        xs={12} 
                        md={12} 
                        lg={4}
                        style={{ 
                            position: 'relative',
                            flexGrow: 1 // flex-grow 속성을 사용하여 grow 효과 적용
                    }}>
                        <Card 
                            sx={{ color: 'white', 
                                backgroundColor: '#343A40', 
                                width: '100%', 
                                boxSizing: 'border-box'  }}
                            onDoubleClick={() => setModalShowPGW(true)}
                        >
                            <CardContent sx={{ padding:'16px', paddingBottom:'0px'}}>
                                <Typography 
                                    gutterBottom 
                                    variant="h5" 
                                    component="div" 
                                    style={{ display: 'flex', alignItems: 'center', fontSize:'30px', width:'100%'  }} // Flexbox 스타일 추가
                                >
                                    <ComputerOutlinedIcon style={{ marginRight: 8, fontSize: 60,
                                        color:
                                        PGWAllBriefData.enable_brief?.enable_count === 0
                                        ? '#808080'
                                        : PGWAllBriefData.status_info?.off_count !== 0
                                        ? '#D50000'
                                        : PGWAllBriefData.alive_info?.down_count !== 0
                                        ? '#FF6D00'
                                        : PGWAllBriefData.idevice_alive_info?.down_count !== 0
                                        ? '#FFD600'
                                        : '#03C75A',
                                    }} /> {/* 아이콘과 텍스트 간의 간격 조절 */}
                                    <Typography 
                                        component="div"
                                        sx={{fontSize:'30px', minWidth:'105px'}}
                                    >
                                        PGW
                                    </Typography>
                                    <Typography 
                                        component="div" 
                                        style={{ 
                                            display: 'flex', 
                                            flexDirection: 'column', 
                                            alignItems: 'center', 
                                            marginLeft: 'auto', 
                                            fontSize: '14px', 
                                            fontWeight: 'bold', 
                                            color: '#E0E0E0' 
                                        }}
                                    >
                                        Total
                                        <Typography component="span" style={{ marginLeft: '5px', color:'#E0E0E0', fontSize:'30px', fontWeight:'bold' }}>
                                            {PGWAllBriefData.enable_brief?.sum}
                                        </Typography>
                                    </Typography>
                                </Typography>
                                <Divider />
                            </CardContent>
                            <CardActions sx={{display:'flex', justifyContent:'right', alignItems:'center', paddingTop:'0px'}}>
                                <ExpandMore
                                    expand={showDropdownPGW}
                                    onClick={toggleDropdownPGW}
                                    aria-expanded={showDropdownPGW}
                                    aria-label="show more"
                                >
                                    <ArrowDropDownIcon sx={{color:'white'}}/>
                                </ExpandMore>
                            </CardActions>
                            <Popover
                                open={openPGW}
                                anchorEl={showDropdownPGW}
                                onClose={handleClosePGW}
                                anchorOrigin={{
                                    vertical: 'bottom',
                                    horizontal: 'right',
                                }}
                                transformOrigin={{
                                    vertical: 'top',
                                    horizontal: 'right',
                                }}
                            >
                                <CardContent sx={{ padding: '0px', paddingBottom:'0px !important',  width:'300px', backgroundColor:'#343A40'}}>
                                    <Typography variant="body2" component='div' color="text.secondary">
                                        <div style={{ padding: '4px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color:'white'}}>
                                            <div style={{width:'50%', color:'#E0E0E0', fontWeight:'bold'}}>활성 현황</div>
                                            <div style={{width:'50%', color:'#E0E0E0'}}>
                                                <div>활성 : {PGWAllBriefData?.enable_brief?.enable_count}</div>
                                                <div>비활성 : {PGWAllBriefData?.enable_brief?.disable_count}</div>
                                            </div>
                                        </div>
                                        <Divider />
                                        <div style={{ padding: '4px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color:'white'}}>
                                            <div style={{width:'50%', color:'#E0E0E0', fontWeight:'bold'}}>단말 통신 현황</div>
                                            <div style={{width:'50%', color:'#E0E0E0'}}>
                                                <div>ON : {PGWAllBriefData?.status_info?.on_count}</div>
                                                <div>OFF : {PGWAllBriefData?.status_info?.off_count}</div>
                                            </div>
                                        </div>
                                        <Divider />
                                        <div style={{ padding: '4px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color:'white'}}>
                                            <div style={{width:'50%', color:'#E0E0E0', fontWeight:'bold'}}>단말 서비스 현황</div>
                                            <div style={{width:'50%', color:'#E0E0E0'}}>
                                                <div>UP : {PGWAllBriefData?.alive_info?.up_count}</div>
                                                <div>DOWN : {PGWAllBriefData?.alive_info?.down_count}</div>
                                            </div>
                                        </div>
                                        <Divider />
                                        <div style={{ padding: '4px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color:'white'}}>
                                            <div style={{width:'50%', color:'#E0E0E0', fontWeight:'bold'}}>연동 Device 현황</div>
                                            <div style={{width:'50%', color:'#E0E0E0'}}>
                                                <div>ALIVE : {PGWAllBriefData?.idevice_alive_info?.up_count}</div>
                                                <div>DEAD : {PGWAllBriefData?.idevice_alive_info?.down_count}</div>
                                                <div>NoMON : {PGWAllBriefData?.idevice_alive_info?.no_monitoring_count}</div>
                                            </div>
                                        </div>
                                    </Typography>
                                </CardContent>
                            </Popover>
                        </Card>
                        <PGWBrief show={modalShowPGW} onHide={() => setModalShowPGW(false)} pgwBrief={PGWAllBriefData}/>
                    </Grid2>
                    <Grid2 
                        xs={12} 
                        md={12}  
                        lg={4}
                        style={{ 
                            position: 'relative', 
                            flexGrow: 1 // flex-grow 속성을 사용하여 grow 효과 적용
                    }}>
                        <Card 
                            sx={{ color: 'white', 
                                backgroundColor: '#343A40', 
                                width: '100%', 
                                boxSizing: 'border-box'  }}
                            //onDoubleClick={() => setModalShowAGENT(true)}
                        >
                            <CardContent sx={{ padding:'16px', paddingBottom:'0px'}}>
                                <Typography 
                                    gutterBottom 
                                    variant="h5" 
                                    component="div" 
                                    style={{ display: 'flex', alignItems: 'center', fontSize:'30px', width:'100%'  }} // Flexbox 스타일 추가
                                >
                                    <DeveloperBoardOutlinedIcon 
                                        style={{ 
                                            marginRight: 8, 
                                            fontSize: 60,
                                            color:'gray',
                                        }}
                                    />
                                    <Typography 
                                        component="div"
                                        sx={{fontSize:'30px', minWidth:'105px'}}
                                    >
                                            AGENT
                                    </Typography>
                                    <Typography 
                                        component="div" 
                                        style={{ 
                                            display: 'flex', 
                                            flexDirection: 'column', 
                                            alignItems: 'center', 
                                            marginLeft: 'auto', 
                                            fontSize: '14px', 
                                            fontWeight: 'bold', 
                                            color: '#E0E0E0' 
                                        }}
                                    >
                                        Total
                                        <Typography component="span" style={{ marginLeft: '5px', color:'#E0E0E0', fontSize:'30px', fontWeight:'bold' }}>
                                            0
                                        </Typography>
                                    </Typography>
                                </Typography>
                                <Divider />
                            </CardContent>
                            <CardActions sx={{display:'flex', justifyContent:'right', alignItems:'center', paddingTop:'0px'}}>
                                <ExpandMore
                                    expand={showDropdownAGENT}
                                    onClick={toggleDropdownAGENT}
                                    aria-expanded={showDropdownAGENT}
                                    aria-label="show more"
                                >
                                    <ArrowDropDownIcon sx={{color:'white'}}/>
                                </ExpandMore>
                            </CardActions>
                            <Popover
                                open={openAgent}
                                anchorEl={showDropdownAGENT}
                                onClose={handleCloseAGENT}
                                anchorOrigin={{
                                    vertical: 'bottom',
                                    horizontal: 'right',
                                }}
                                transformOrigin={{
                                    vertical: 'top',
                                    horizontal: 'right',
                                }}
                            >
                                <CardContent sx={{ padding: '0px', paddingBottom:'0px !important',  width:'300px', backgroundColor:'#343A40'}}>
                                    <Typography variant="body2" component='div' color="text.secondary">
                                        <div style={{ padding: '4px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color:'white'}}>
                                            <div style={{width:'50%', color:'#E0E0E0', fontWeight:'bold'}}>단말 서비스 현황</div>
                                            <div style={{width:'50%', color:'#E0E0E0'}}>
                                                <div>UP : 0</div>
                                                <div>DOWN : 0</div>
                                            </div>
                                        </div>
                                    </Typography>
                                </CardContent>
                            </Popover>
                        </Card>
                        {/* 모달 컴포넌트 */}
                    </Grid2>
                </Grid2>

                {/*PGW 그룹 현황*/}
                <div style={{ padding:'20px', paddingTop:'0px' }}>
                    <div style={{
                        color: '#1976D2',
                        fontSize: '25px',
                        fontWeight: 'bold',
                        height: '35px',
                        padding:'2px',
                    }}>PGW 그룹별 현황</div>
                    <div style={{
                        backgroundColor: '#EEEEEE',
                        borderRadius: '4px',
                        width: '100%',
                        height: '230px',
                        display: 'flex',
                        flexWrap: 'wrap', // 아이템들이 넘치면 다음 줄로 넘어가게 함
                        overflowY: 'auto', // 세로 방향으로 내용이 넘칠 경우 스크롤 가능
                        alignItems: 'flex-start' // 자식 요소들이 상단 정렬되도록 함
                    }}>
                        <Grid2 container justifyContent="left" spacing={2} sx={{ margin: "0px 20px" }}>
                            {PGWGAllBriefData?.length > 0 ? (
                                PGWGAllBriefData.map((child, index) => (
                                    <Grid2
                                        key={child.id}
                                        xs={12}
                                        sm={6}
                                        md={4}
                                        lg={3}
                                        xl={1.5}
                                        sx={{
                                            display: "flex",
                                            justifyContent: "center",
                                            alignItems: "center",
                                            padding: '8px 8px !important',
                                        }}
                                    >
                                        <CustomTooltip
                                            title={`PGW 갯수: ${child.enable_count}`}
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
                                            <div
                                                onDoubleClick={() => {
                                                    if (child.enable_count !== 0) {
                                                        setSelectedGroupId(child.id); // 선택된 그룹 ID 설정
                                                        setModalShowPGWGr(true); // 모달 표시
                                                    }
                                                }}
                                                onMouseEnter={() => setHoveredChildId(child.id)}
                                                onMouseLeave={() => setHoveredChildId(null)}
                                                style={{
                                                    width: '130px',
                                                    height: '86px',
                                                    justifyContent: 'center',
                                                    alignItems: 'center',
                                                    display: 'flex',
                                                    flexDirection: 'column', // 요소들을 수직(열) 방향으로 정렬
                                                    position: 'relative', // 툴팁을 위한 포지셔닝 컨텍스트
                                                }}
                                            >
                                                <ApartmentOutlinedIcon
                                                    sx={{
                                                        color:
                                                            child.grp_sts === 3
                                                                ? '#CE0000' // Critical 상태 (빨간색)
                                                                : child.grp_sts === 2
                                                                ? '#FF6D00' // Major 상태 (주황색)
                                                                : child.grp_sts === 1
                                                                ? '#FFD600' // Minor 상태 (초록색)
                                                                : child.grp_sts === 0
                                                                ? '#03C75A' // Minor 상태 (초록색)
                                                                : 'gray', // Normal 상태 (회색)
                                                        fontSize: 50,
                                                    }}
                                                />
                                                <div style={{ fontSize: 12 }}>{child.label}</div>
                                            </div>
                                        </CustomTooltip>
                                    </Grid2>
                                ))
                            ) : (
                                <div style={{ textAlign: 'center', marginTop: '20px' }}>No data available</div> // 데이터가 없을 때 표시
                            )}
                        </Grid2>
                        <PGWGBrief
                            show={modalShowPGWGr}
                            selectedGroupId={selectedGroupId} // 선택된 그룹 ID를 모달에 전달
                            pgwgBrief={PGWGAllBriefData.find(data => data.id === selectedGroupId)} // 선택된 그룹의 데이터를 전달
                            onHide={() => setModalShowPGWGr(false)}
                        />
                    </div>
                </div>
            </div>
            {/*로그 목록*/}
            <div 
                style={{
                    padding: '20px',
                    paddingTop: '0px',
                    overflowX: 'auto', // 가로 스크롤 허용
                    maxWidth: "calc(100vw - 40px)"
                }}
            >
                <div>
                    <div 
                        style={{
                            color: '#1976D2',
                            marginBottom: '5px',
                            fontSize: '25px',
                            fontWeight: 'bold',
                            display: 'flex',
                            justifyContent: 'space-between',
                            height: '35px',
                            borderTop: '1px solid #E0E0E0',
                            borderBottom: '1px solid #E0E0E0',
                            padding: '2px 10px 2px 0px',
                        }}
                    >
                        로그 목록
                        <IconButton 
                            aria-label="example" 
                            sx={{ 
                                color: 'white', 
                                width: 40, 
                                backgroundColor: '#3F51B5', 
                                '&:hover': { backgroundColor: '#5A6ABE' }, 
                                borderRadius: 2 
                            }}
                            onClick={handleRefreshClick}
                        >
                            <CachedIcon />
                        </IconButton>
                    </div>

                    <Box 
                        sx={{
                            paddingTop: '0px',
                            overflowX: 'auto',
                            width: '100%',
                        }}
                    >
                        <Box> {/* 양쪽 패딩을 고려한 너비 설정 */}
                            <TableContainer 
                                sx={{ 
                                    maxHeight: 290, 
                                    overflowX: 'auto', // 가로 스크롤 활성화
                                }} 
                                onScroll={handleScroll} 
                                ref={scrollContainerRef}
                            >
                                <Table 
                                    stickyHeader 
                                    aria-label="sticky table"
                                >
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{whiteSpace:'nowrap', fontWeight:'bold', paddingTop:'5px', paddingBottom:'5px'}}>#</TableCell>
                                            <TableCell align="left" sx={{whiteSpace:'nowrap', paddingTop:'5px', paddingBottom:'5px'}}>날짜</TableCell>
                                            <TableCell align="left" sx={{whiteSpace:'nowrap', paddingTop:'5px', paddingBottom:'5px'}}>이름</TableCell>
                                            <TableCell align="left" sx={{whiteSpace:'nowrap', paddingTop:'5px', paddingBottom:'5px'}}>모델명</TableCell>
                                            <TableCell align="left" sx={{whiteSpace:'nowrap', paddingTop:'5px', paddingBottom:'5px'}}>Protocol</TableCell>
                                            <TableCell align="left" sx={{whiteSpace:'nowrap', paddingTop:'5px', paddingBottom:'5px'}}>SRC&nbsp;IP</TableCell>
                                            <TableCell align="left" sx={{whiteSpace:'nowrap', paddingTop:'5px', paddingBottom:'5px'}}>SRC&nbsp;PORT</TableCell>
                                            <TableCell align="left" sx={{whiteSpace:'nowrap', paddingTop:'5px', paddingBottom:'5px'}}>SRC&nbsp;MAC</TableCell>
                                            <TableCell align="left" sx={{whiteSpace:'nowrap', paddingTop:'5px', paddingBottom:'5px'}}>DST&nbsp;IP</TableCell>
                                            <TableCell align="left" sx={{whiteSpace:'nowrap', paddingTop:'5px', paddingBottom:'5px'}}>DST&nbsp;PORT</TableCell>
                                            <TableCell align="left" sx={{whiteSpace:'nowrap', paddingTop:'5px', paddingBottom:'5px'}}>DST&nbsp;MAC</TableCell>
                                            <TableCell align="left" sx={{whiteSpace:'nowrap', paddingTop:'5px', paddingBottom:'5px'}}>ACTION</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {LogData.length > 0 ? (
                                            LogData.map((child, index) => (
                                                <CustomTooltip
                                                    key={index}
                                                    title={child.event_msg}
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
                                                    <React.Fragment key={index}>
                                                        <TableRow key={index}
                                                            sx={{ '&:last-child td, &:last-child th': { border: 0 }, 
                                                            '&:hover': {
                                                                    backgroundColor: '#f5f5f5', // 진한 회색 배경
                                                                    cursor: 'pointer', // 호버 시 마우스 포인터 변경 (선택 사항)
                                                                },
                                                            }}
                                                        >
                                                                <TableCell sx={{whiteSpace:'nowrap', paddingTop:'2px', paddingBottom:'2px'}} component="th" scope="row">
                                                                    {index + 1}
                                                                </TableCell>
                                                                <TableCell sx={{whiteSpace:'nowrap', paddingTop:'2px', paddingBottom:'2px', fontSize:'13px'}} align="left">{child.update_time}</TableCell>
                                                                <TableCell sx={{whiteSpace:'nowrap', paddingTop:'2px', paddingBottom:'2px', fontSize:'13px'}} align="left">{child.dvc_nm}</TableCell>
                                                                <TableCell sx={{whiteSpace:'nowrap', paddingTop:'2px', paddingBottom:'2px', fontSize:'13px'}} align="left">{getDvcTpToStr(child.dvc_tp)}</TableCell>
                                                                <TableCell sx={{whiteSpace:'nowrap', paddingTop:'2px', paddingBottom:'2px', fontSize:'13px'}} align="left">{child.protocol}</TableCell>
                                                                <TableCell sx={{whiteSpace:'nowrap', paddingTop:'2px', paddingBottom:'2px', fontSize:'13px'}} align="left">{child.src_ip_string}</TableCell>
                                                                <TableCell sx={{whiteSpace:'nowrap', paddingTop:'2px', paddingBottom:'2px', fontSize:'13px'}} align="left">{child.src_port}</TableCell>
                                                                <TableCell sx={{whiteSpace:'nowrap', paddingTop:'2px', paddingBottom:'2px', fontSize:'13px'}} align="left">{getEventMsgToMac(child.event_msg, 'src')}</TableCell>
                                                                <TableCell sx={{whiteSpace:'nowrap', paddingTop:'2px', paddingBottom:'2px', fontSize:'13px'}} align="left">{child.dst_ip_string}</TableCell>
                                                                <TableCell sx={{whiteSpace:'nowrap', paddingTop:'2px', paddingBottom:'2px', fontSize:'13px'}} align="left">{child.dest_port}</TableCell>
                                                                <TableCell sx={{whiteSpace:'nowrap', paddingTop:'2px', paddingBottom:'2px', fontSize:'13px'}} align="left">{getEventMsgToMac(child.event_msg, 'dst')}</TableCell>
                                                                <TableCell sx={{whiteSpace:'nowrap', paddingTop:'2px', paddingBottom:'2px', fontSize:'13px'}} align="left">{child.action}</TableCell>
                                                        </TableRow>
                                                    </React.Fragment>
                                                </CustomTooltip>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={12} align="center">데이터가 없습니다.</TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                            <div style={{display:"flex", justifyContent:'right', alignItems:'center', margin:'5px 5px', fontSize:'14px'}}>1-{LogData.length}&nbsp;of&nbsp;{pagination.rowsNumber}</div>
                        </Box>
                    </Box>
                </div>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
            </div>
        </div>
    );
};

export default DashboardMain;