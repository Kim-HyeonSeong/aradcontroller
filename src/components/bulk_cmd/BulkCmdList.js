import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tooltip, tooltipClasses, LinearProgress, Box, Badge } from '@mui/material';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import WarningIcon from '@mui/icons-material/Warning';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import GetAppIcon from '@mui/icons-material/GetApp';
import * as XLSX from 'xlsx';
import * as CstDef from '../../commons/CstDef';
import * as CvtStr from '../../commons/ConvertValStr';
import { applyCmd } from './api/ApplyCmdList';
import { createRbCmd } from './convert/CreateRbCmdList'
import { getContentCreateIot } from './convert/iot/ConvertIotDeviceCmd';
import { getContentCreateSnw } from './convert/snw/ConvertServiceNetworkCmd';
import { getContentMapIotToDvc } from './convert/device/ConvertDeviceCmd';
import { getContentMapSnwToSnwg } from './convert/snw/ConvertServiceNetworkGroupCmd';
import { getContentMapPolToPolg, getContentMapPolToPolgImport } from './convert/pol/ConvertPolicyGroupCmd';
import { ProgressContext } from '../../actions/ProgressAlert';
import SesstionError from '../cards/SesstionError';


const CustomTooltip = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} />
    ))(({ theme }) => ({
    [`& .${tooltipClasses.arrow}`]: {
        color: theme.palette.common.white,
    },
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: '#3F51B5',
        maxWidth: '1000px',
    },
}));

const BulkCmdList = ({show, onHide, data, onRefresh, alert, status, onImportError}) => {
    const [cmdData, setCmdData] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const [hasDefaultResult, setHasDefaultResult] = useState(false);
    const [isRollbackReady, setIsRollbackReady] = useState(false);
    const [allPass, setAllPass] = useState(false);
    const [closeFlag, setCloseFlag] = useState(false);
    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가
    const [errorValue, setErrorValue] = useState(false); // 에러 메시지를 저장할 상태 추가
    const [createdIds, setCreatedIds] = useState([]); // 생성된 ID 목록 저장
    const [isRollbackMode, setIsRollbackMode] = useState(false); // 롤백 모드 추적
    
    // 상태 카운트 추가
    const [statusCount, setStatusCount] = useState({
        success: 0,
        fail: 0,
        waiting: 0
    });

    const { showProgress, hideProgress } = useContext(ProgressContext);

    const displayedData = rowsPerPage === -1 ? cmdData : cmdData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

    // 페이지 이동 시 호출되는 핸들러
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    // 페이지당 항목 수 변경 시 호출되는 핸들러
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0); // 페이지당 항목 수 변경 시 첫 페이지로 이동
    };

    const handleClose = () => {
        console.log("data", data);
        console.log("errorValue", errorValue);
        if (errorValue) {
            setErrorModal(true);
            dataReset();
        } else {
            // 자식 상태 allPass를 그대로 부모의 onHide로 전달
            // 롤백 모드일 때는 빈 배열 전달
            const idsToPass = isRollbackMode ? [] : createdIds;
            if (alert === 'PGW' && allPass) {
                onHide(true, idsToPass);
            } else {
                onHide(false, idsToPass);
            }
            dataReset();
        }
        // 필요하다면 onReset(); // 상위 컴포넌트의 handleReset 호출
    };

    const dataReset = () => {
        setCmdData([]);
        setErrorValue(false);
        setErrorMessage('');
        setAllPass(false);
        setHasDefaultResult(false);
        setIsRollbackReady(false);
        setCloseFlag(false);
        setStatusCount({ success: 0, fail: 0, waiting: 0 });
        setCreatedIds([]);
        setIsRollbackMode(false);

    }

    const createCmdList = (dataList) => {
        const cmdList = [];

        if (dataList.length === 0) {
            return;
        }

        for (let cmd of dataList) {
            cmd.seq_id = Number(cmdList.length) + 1;
            cmd.category_str = CvtStr.getBulkCategoryToStr(cmd.category);
            cmd.method_str = CvtStr.getBulkMethodToStr(cmd.method);
            cmd.result_str = CvtStr.getBulkProcToStr(cmd.result);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
    }

    const setRollback = () => {
        // 성공값만 필터링
        const successCmdList = cmdData.filter(cmd => cmd.result === CstDef.BULK_PROC_SUCCESS);
        console.log("성공 명령 리스트:", successCmdList);

        let rbCmdList = [];

        for (let cmd of successCmdList) {
            console.log("cmd:", cmd);
            let rbCmd = createRbCmd(cmd);
            console.log("rbCmd:", rbCmd);
    
            if (rbCmd.cmd === null) {
                cmd.msg = rbCmd.msg; // 메시지 업데이트
                continue;
            }
    
            rbCmd.cmd.seq_id = rbCmdList.length + 1; // 순서 업데이트
            rbCmd.cmd.category_str = CvtStr.getBulkCategoryToStr(rbCmd.cmd.category);
            rbCmd.cmd.method_str = CvtStr.getBulkMethodToStr(rbCmd.cmd.method);
            rbCmd.cmd.result_str = CvtStr.getBulkProcToStr(rbCmd.cmd.result);
            rbCmdList.push(rbCmd.cmd); // 정방향으로 추가

        }

        rbCmdList.reverse(); // 명령 리스트 순서를 반대로 정렬

        rbCmdList.forEach((cmd, index) => {
            cmd.seq_id = index + 1; // seq_id 다시 설정
        });
    
        setCmdData(rbCmdList); // 초기화된 롤백 명령 리스트로 업데이트
        console.log("롤백 명령리스트 생성:", rbCmdList);
        setHasDefaultResult(false);
        setIsRollbackReady(false); // 롤백 준비 완료 상태로 설정
        setIsRollbackMode(true); // 롤백 모드 활성화

        setStatusCount({ success: 0, fail: 0, waiting: 0 });
    };

    const handleApply = async () => {
        let localAllPass = true;
        const localCreatedIds = []; // 생성된 ID들을 저장할 배열

        setStatusCount({
            success: 0,
            fail: 0,
            waiting: cmdData.length
        });
    
        if (
            data.category === CstDef.BULK_CATEGORY_BACKUP_CONTROLLER &&
            data.method === CstDef.BULK_METHOD_PUT &&
            data.action === CstDef.NEW_BULK_ACTION_RESTORE) 
        {
            showProgress('circular', 'DB 복원 중...');
        } else if (data.category === CstDef.BULK_CATEGORY_BACKUP_CONTROLLER &&
            data.method === CstDef.BULK_METHOD_PUT &&
            data.action === CstDef.NEW_BULK_ACTION_INITIAL) 
            {
            showProgress('circular', 'DB 초기화 중...');
        } else if (
            data.category === CstDef.BULK_CATEGORY_AES_POLICY &&
            data.method === CstDef.BULK_METHOD_PUT
        ) {
            showProgress('circular', 'AES Policy 적용 중...');
        } else if (
            data.category === CstDef.BULK_CATEGORY_AES_PROFILE &&
            data.method === CstDef.BULK_METHOD_PUT
        ) {
            showProgress('circular', 'AES Profile 적용 중...');
        }
    
        try {
            for (let cmd of cmdData) {
                cmd.result = CstDef.BULK_PROC_WAITING;
                cmd.result_str = CvtStr.getBulkProcToStr(cmd.result);
            }

            for (let cmd of cmdData) {
                if (closeFlag) break;
    
                let ret = await applyCmd(cmd);
    
                if (ret.result === CstDef.BULK_PROC_SUCCESS) {
                    if (
                        cmd.category === CstDef.BULK_CATEGORY_POL &&
                        cmd.method === CstDef.BULK_METHOD_POST &&
                        cmd.action === CstDef.NEW_BULK_ACTION
                    ) {
                        cmd.info.data.svc_policy_id = ret.pol_id;
                        cmd.msg = '정책 ID: ' + String(ret.pol_id);
                        updatePolgMapToBulkCmd(data, cmd.info);

                    } else if (
                        cmd.category === CstDef.BULK_CATEGORY_SNW &&
                        cmd.method === CstDef.BULK_METHOD_POST &&
                        cmd.action === CstDef.NEW_BULK_ACTION
                    ) {
                        cmd.info.data.snw_id = ret.snw_id;
                        cmd.info.data.id = ret.snw_id;
                        cmd.content = getContentCreateSnw(cmd.info);
                        cmd.msg = '서비스 네트워크 ID: ' + String(ret.snw_id);
                        updateSnwgMapToBulkCmd(data, cmd.info);
                    } else if (
                        cmd.category === CstDef.BULK_CATEGORY_IOT &&
                        cmd.method === CstDef.BULK_METHOD_POST &&
                        cmd.action === CstDef.NEW_BULK_ACTION
                    ) {
                        console.log("cmd:", cmd);
                        console.log("ret:", ret);

                        cmd.info.data.id = ret.iot_id;
                        cmd.info.iot_id = ret.iot_id;
                        cmd.content = getContentCreateIot(cmd.info);
                        cmd.msg = ret.msg;
                        updateIotMapToBulkCmd(data, cmd.info);
                    }
                }

                checkReturnCreateId(cmd, ret);
                
                // 생성된 ID 정보 수집
                if (ret.created_category && ret.created_id) {
                    localCreatedIds.push({
                        category: ret.created_category,
                        id: ret.created_id
                    });
                }
    
                cmd.result = ret.result;
                cmd.result_str = CvtStr.getBulkProcToStr(ret.result);
                cmd.msg = typeof ret.msg === 'object' && ret.msg !== null
                    ? (ret.msg.message || JSON.stringify(ret.msg))
                    : (ret.msg || '');

                setStatusCount(prev => {
                    if (ret.result === CstDef.BULK_PROC_SUCCESS) {
                        return {
                            success: prev.success + 1,
                            fail: prev.fail,
                            waiting: prev.waiting - 1
                        };
                    } else if (ret.result === CstDef.BULK_PROC_FAIL) {
                        return {
                            success: prev.success,
                            fail: prev.fail + 1,
                            waiting: prev.waiting - 1
                        };
                    }
                    return prev;
                });
    
                if (ret.result === CstDef.BULK_PROC_FAIL) {
                    localAllPass = false;
                    if (cmd.action === CstDef.NEW_BULK_ACTION_IMPORT && onImportError && ret.data) {
                        dataReset();
                        onImportError(ret.data.errors || ret.data);
                    } else if (cmd.msg === 'Failed to Get Admin ID') {
                        setErrorMessage('Failed to Get Admin ID');
                        setErrorValue(true);
                    }
                    const hasSuccess = cmdData.some(c => c.result === CstDef.BULK_PROC_SUCCESS);
                    if (hasSuccess) {
                        setHasDefaultResult(true);
                        setIsRollbackReady(true);
                    }
                    break;
                }    
            }
    
            setCmdData([...cmdData]);
            setAllPass(localAllPass);
            setCreatedIds(localCreatedIds); // 생성된 ID 목록 저장


    
            if (data.category === CstDef.BULK_CATEGORY_SYSTEM_SETTING && 
                data.action === CstDef.NEW_BULK_ACTION_REBOOT) 
            {
                setErrorMessage('System reboot');
                logoutCmd();
            } else if (
                data.category === CstDef.BULK_CATEGORY_BACKUP_CONTROLLER && 
                (data.action === CstDef.NEW_BULK_ACTION_RESTORE || 
                data.action === CstDef.NEW_BULK_ACTION_INITIAL)) 
            {
                setErrorMessage('db reset');
                logoutCmd();
            } else if (localAllPass) {
                // 모든 명령이 성공하면 1초 후 자동으로 창 닫기
                setTimeout(() => {
                    dataReset();
                    // 롤백 모드일 때는 빈 배열 전달
                    const idsToPass = isRollbackMode ? [] : localCreatedIds;
                    if (alert === 'PGW' || status) {
                        onHide(true, idsToPass);
                    } else {
                        onHide(false, idsToPass);
                    }
                }, 1000);
            }

        } finally {
            // 🔹 모든 작업이 끝나면 hideProgress() 호출
            hideProgress();
        }
    };

    const logoutCmd = () => {
        setErrorModal(true);
    }

    const updatePolgMapToBulkCmd = (cmdData, info) => {
        console.log("updatePolgMapToBulkCmd info:", info);
        console.log ("cmdData:", cmdData);

        for (let cmd of cmdData) {
            if (
                cmd.category === CstDef.BULK_CATEGORY_POLG &&
                cmd.method === CstDef.BULK_METHOD_PUT &&
                cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM
            ) {
                cmd.info.data.policy_ids.push(String(info.data.svc_policy_id));
                cmd.msg = '';
                cmd.content = getContentMapPolToPolgImport(cmd.info);
            }

            console.log("cmd.content :", cmd.content);
        }
    }

    const updateSnwgMapToBulkCmd = (cmdData, info) => {
        console.log("updateSnwgMapToBulkCmd info:", info);
        console.log("cmdData:", cmdData);

        for (let cmd of cmdData) {
            if (
                cmd.category === CstDef.BULK_CATEGORY_SNWG &&
                cmd.method === CstDef.BULK_METHOD_PUT &&
                cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM &&
                cmd.info.snw_name === info.data.name
            ) {
                cmd.info.snw_id = info.data.snw_id;
                cmd.info.data.id_list.push(String(cmd.info.snw_id));
                cmd.msg = '';
                cmd.content = getContentMapSnwToSnwg(cmd.info);
            }
        }
    }

    const updateIotMapToBulkCmd = (cmdData, info) => {
        for (let cmd of cmdData) {
            if (
                cmd.category === CstDef.BULK_CATEGORY_PGW &&
                cmd.method === CstDef.BULK_METHOD_PUT &&
                cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM &&
                cmd.info.iot_name === info.data.name
            ) {
                console.log("cmd:", cmd);
                cmd.info.data.idevice_id = info.iot_id;
                cmd.msg = '';
                cmd.content = getContentMapIotToDvc(cmd.info);
            }
        }
    }

    const checkReturnCreateId = (cmd, ret) => {
        if (cmd.method === CstDef.BULK_METHOD_POST && 
            cmd.action === CstDef.NEW_BULK_ACTION &&
            ret.result === CstDef.BULK_PROC_SUCCESS
        ) {
            if (cmd.category === CstDef.BULK_CATEGORY_IOT && ret.iot_id) {
                ret.created_category = cmd.category;
                ret.created_id = ret.iot_id;
            } else if (cmd.category === CstDef.BULK_CATEGORY_VNG && cmd.info?.data?.id) {
                ret.created_category = cmd.category;
                ret.created_id = cmd.info.data.id;
            } else if (cmd.category === CstDef.BULK_CATEGORY_VN && cmd.info?.data?.vr?.id) {
                ret.created_category = cmd.category;
                ret.created_id = cmd.info.data.vr.id;
            } else if (cmd.category === CstDef.BULK_CATEGORY_POLG && cmd.info?.data?.id) {
                ret.created_category = cmd.category;
                ret.created_id = cmd.info.data.id;
            } else if (cmd.category === CstDef.BULK_CATEGORY_POL && ret.pol_id) {
                ret.created_category = cmd.category;
                ret.created_id = ret.pol_id;
            } else if (cmd.category === CstDef.BULK_CATEGORY_SNWG && cmd.info?.data?.svc_ntwk_group?.id) {
                ret.created_category = cmd.category;
                ret.created_id = cmd.info.data.svc_ntwk_group.id;
            } else if (cmd.category === CstDef.BULK_CATEGORY_SNW && cmd.info?.data?.id) {
                ret.created_category = cmd.category;
                ret.created_id = cmd.info.data.id;
            }
        }
    }

    const onExport = () => {
        const headers = ['순서', '카테고리', 'Method', '내용', '결과', '메시지'];
        const data = displayedData.map(item => 
            [item.seq_id, item.category_str, item.method_str, item.content, item.result_str, item.msg]
        );

        // 엑셀 워크시트 생성
        const worksheet = XLSX.utils.aoa_to_sheet([headers, ...data]);

        // 셀 너비 설정
        const columnWidths = [
            { wch: 10 }, // 순서 (10 characters)
            { wch: 15 }, // 카테고리 (15 characters)
            { wch: 10 }, // Method (10 characters)
            { wch: 100 }, // 내용 (50 characters)
            { wch: 15 }, // 결과 (15 characters)
            { wch: 30 }, // 메시지 (30 characters)
        ];
        worksheet['!cols'] = columnWidths;

        // 엑셀 워크북 생성
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Export_CMD-LIST');

        // 엑셀 파일 다운로드
        XLSX.writeFile(workbook, 'Export_CMD-LIST.xlsx'); // 파일 이름 설정
    }

    useEffect(() => {
        if (show) {
            console.log("BulkCmdList Data:", data);
    
            createCmdList(Array.isArray(data) ? data : [data]);
        }
    }, [show, data]);

    // const displayedData = useMemo(() => {
    // return rowsPerPage === -1
    //     ? cmdData
    //     : cmdData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    // }, [cmdData, page, rowsPerPage]);

    return (
        <Dialog
            open={show}
            onClose={onHide}
            aria-labelledby="draggable-dialog-title"
            onKeyDown={(e) => {
                if (e.key !== 'Enter') return;
                // textarea 등 멀티라인 입력은 제외
                if (e.target.tagName === 'TEXTAREA') return;
                e.preventDefault();

                if (hasDefaultResult) {
                    if (isRollbackReady) {
                        setRollback();
                    } else {
                        handleApply();
                    }
                } else {
                    const applyDisabled = allPass
                        || displayedData.length === 0
                        || displayedData.some(cmd => cmd.result === CstDef.BULK_PROC_WAITING || cmd.result === CstDef.BULK_PROC_FAIL);
                    if (!applyDisabled) {
                        handleApply();
                    }
                }
            }}
            PaperProps={{
                sx: {
                  width: 'auto', // 원하는 너비로 설정
                  minWidth: '1000px', // 최소 너비 설정
                  maxWidth: 'none', // 기본 maxWidth 제한을 해제
                  height: 'auto', // 원하는 높이로 설정
                },
            }}
        >
            <DialogTitle sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', backgroundColor: '#171C61', padding:'8px 24px !important'}}>
                <div style={{display:'flex', alignItems:'center', gap:'16px', flex: 1}}>
                    <div style={{color: 'white', fontSize:'20px', fontWeight:'bold', whiteSpace:'nowrap'}}>
                        Command List &nbsp;(성공: {statusCount.success} / 실패: {statusCount.fail} / 대기중: {statusCount.waiting})
                    </div>
                    <Box sx={{ position: 'relative', width: '300px', maxWidth: '300px' }}>
                        <LinearProgress
                            variant="determinate"
                            value={(() => {
                                const total = statusCount.success + statusCount.fail + statusCount.waiting;
                                if (total === 0) return 0;
                                return ((statusCount.success + statusCount.fail) / total) * 100;
                            })()}
                            sx={{
                                height: 25,
                                borderRadius: 5,
                                backgroundColor: 'grey',
                                '& .MuiLinearProgress-bar': {
                                    backgroundColor: statusCount.fail > 0 ? '#CE0000' : '#00C853',
                                    borderRadius: 5,
                                }
                            }}
                        />
                        <Box
                            sx={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Box
                                sx={{
                                    backgroundColor: 'white',
                                    color: 'black',
                                    padding: '2px 8px',
                                    borderRadius: '10px',
                                    fontSize: '12px',
                                    fontWeight: 'bold',
                                }}
                            >
                                {(() => {
                                    const total = statusCount.success + statusCount.fail + statusCount.waiting;
                                    if (total === 0) return '0%';
                                    return `${Math.round(((statusCount.success + statusCount.fail) / total) * 100)}%`;
                                })()}
                            </Box>
                        </Box>
                    </Box>
                </div>
                <Button variant="contained" sx={{height:'30px', width:'100px', fontSize:'13px', color:'white', margin:'0px 5px', background:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    onClick={onExport}
                >
                    <GetAppIcon sx={{maxHeight:'30px'}}/>&nbsp;Export
                </Button>
            </DialogTitle>
            <DialogContent sx={{padding:'16px'}}>
                <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'auto'}}>
                    <Table stickyHeader aria-label="sticky table" size="small">
                        <TableHead sx={{borderBottom:'2px solid #dddddd'}}>
                            <TableRow>
                                <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap', width:'50px'}}>순서</TableCell>
                                <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap', width:'70px'}}>카테고리</TableCell>
                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap', width:'70px'}}>Method</TableCell>
                                <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap', width:'550px'}}>내용</TableCell>
                                <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap', width:'100px'}}>결과</TableCell>
                                <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap', width:'100px'}}>메시지</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {displayedData.length > 0 ? (
                                displayedData.map((entry) => (
                                    <TableRow
                                        key={entry.seq_id}
                                        sx={{
                                            height: '28px', // 행 높이 고정
                                            '&:hover': {
                                                backgroundColor: '#F7F7F7',
                                            },
                                        }}
                                    >
                                        <TableCell
                                            sx={{
                                                padding: '4px 8px 4px 16px', // 셀 패딩
                                                fontSize: '12px',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {entry.seq_id}
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                padding: '4px 8px 4px 16px',
                                                fontSize: '12px',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {entry.category_str}
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                padding: '4px 8px 4px 16px',
                                                fontSize: '12px',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {entry.method_str}
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                padding: '4px 8px 4px 16px',
                                                fontSize: '12px',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            <div style={{display:'flex', alignItems:'center'}}>
                                                <CustomTooltip
                                                    title={entry.content}
                                                    placement="bottom"
                                                    PopperProps={{
                                                        modifiers: [
                                                            {
                                                                name: 'offset',
                                                                options: {
                                                                    offset: [0, -5], // 수평 방향으로는 0, 수직 방향으로는 -10 조정
                                                                },
                                                            },
                                                        ],
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            maxWidth: '900px', // 최대 너비 제한
                                                            whiteSpace: 'nowrap',
                                                        }}
                                                    >
                                                        {entry.content}
                                                    </div>
                                                </CustomTooltip>
                                                <CustomTooltip
                                                    title="copy to clipboard"
                                                    placement="bottom"
                                                    PopperProps={{
                                                        modifiers: [
                                                            {
                                                                name: 'offset',
                                                                options: {
                                                                    offset: [0, -5],
                                                                },
                                                            },
                                                        ],
                                                    }}
                                                >
                                                    <ContentCopyIcon
                                                        sx={{
                                                            cursor: 'pointer',
                                                            marginLeft: '8px',
                                                            flexShrink: 0,
                                                            fontSize: '14px',
                                                            padding: '2px',
                                                            borderRadius: '4px',
                                                            '&:hover': {
                                                                backgroundColor: '#e0e0e0',
                                                            },
                                                        }}
                                                        onClick={() => {
                                                            navigator.clipboard.writeText(entry.content);
                                                        }}
                                                    />
                                                </CustomTooltip>
                                            </div>
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                padding: '4px 8px 4px 16px',
                                                fontSize: '12px',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            <div
                                                style={{
                                                    backgroundColor: entry.result_str === '성공' ? '#00C853' : entry.result_str === '실패' ? '#CE0000' : 'transparent',
                                                    color: entry.result_str === '성공' || entry.result_str === '실패' ? '#FFFFFF' : '#000000',
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {entry.result_str || ''}
                                            </div>
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                padding: '4px 8px 4px 16px',
                                                fontSize: '12px',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {typeof entry.msg === 'object' && entry.msg !== null
                                                ? (entry.msg.message || JSON.stringify(entry.msg))
                                                : (entry.msg || '')}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow
                                    sx={{
                                        height: '28px',
                                    }}
                                >
                                    <TableCell colSpan={3} style={{ textAlign: 'left', padding: '4px 10px', borderBottom: 'none' }}>
                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                {data.length > 0 && (
                    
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
                        rowsPerPageOptions={[50, 100, { label: 'All', value: -1 }]}
                        component="div"
                        count={data.length}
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
                )}
            <Divider />
            </DialogContent>
            <DialogActions sx={{
                display: 'flex',            // Flexbox 사용
                justifyContent: 'center',   // 가로 가운데 정렬
                alignItems: 'center',        // 세로 가운데 정렬
                padding: '20px !important',        // 내부 padding
                paddingTop: '0px !important',        // 내부 padding
            }}>
                {hasDefaultResult ? (
                    <>
                        {isRollbackReady ? (
                            <Button onClick={setRollback} color="primary" variant="contained" sx={{ padding:'6px 10px', backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' } }}>
                                롤백 명령리스트 생성
                            </Button>
                        ) : (
                            <Button onClick={handleApply} color="primary" variant="contained" sx={{ padding:'6px 10px', backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' } }}>
                                롤백 명령리스트 수행
                            </Button>
                        )}
                    </>
                ) : (
                    <Button onClick={handleApply} color="primary" variant="contained" sx={{ padding:'6px 10px', backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' }}}
                        disabled={allPass || displayedData.length === 0 || displayedData.some(cmd => cmd.result === CstDef.BULK_PROC_WAITING || cmd.result === CstDef.BULK_PROC_FAIL)}
                    >
                        명령리스트 수행
                    </Button>
                )}
                <Button
                    onClick={handleClose}
                    color="primary"
                    variant="contained"
                    sx={{padding:'6px 10px', backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' }}}
                >
                    종료
                </Button>
                <SesstionError show={errorModal} onHide={handleClose} errorMessage={errorMessage} warningError={errorValue}/>
            </DialogActions>
        </Dialog>
    );
};

export default BulkCmdList;