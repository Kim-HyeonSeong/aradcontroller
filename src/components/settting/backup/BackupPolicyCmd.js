import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tooltip, tooltipClasses } from '@mui/material';
import React, { act, useEffect, useState } from 'react';
import WarningIcon from '@mui/icons-material/Warning';
import { api } from '../../../api/Axios';
import * as CstDef from '../../../commons/CstDef';
import * as SpnType from '../../../commons/SpnTypeList';

const API_POL_URL = '/api/v1/policy';
const API_GRP_URL = '/api/v1/policy_group';

let SEQ_ID = 1;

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

const BackupPolicyCmd = ({show, onHide, poliGrpData, policyData, onReset}) => {
    const [cmdData, setCmdData] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const [hasDefaultResult, setHasDefaultResult] = useState(false);
    const [isRollbackReady, setIsRollbackReady] = useState(false);
    const [allPass, setAllPass] = useState(false);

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
        dataReset();
        onReset(); // 상위 컴포넌트의 handleReset 호출
        onHide();
    }

    const dataReset = () => {
        setCmdData([]);
        setAllPass(false);
        setHasDefaultResult(false);
        setIsRollbackReady(false);
        SEQ_ID = 1;
    }

    useEffect(() => {
        if (show) {
            console.log("PolicyGrp", poliGrpData);
            console.log("Policy", policyData);

            updatePolicyGrp(poliGrpData);
            createPolicyCmdData(policyData);
            mapCmdData(policyData);
        }
    }
    , [show, poliGrpData, policyData]);

    const updatePolicyGrp = (data) => {
        let result = [];
    
        // isNew가 true인 항목을 찾고 정렬을 위해 parent_id 기반으로 그룹화
        const findNewItems = (items) => {
            for (const item of items) {
                if (item.isNew) {
                    result.push(item);
                }
                // children이 존재하면 재귀적으로 탐색
                if (item.children && item.children.length > 0) {
                    findNewItems(item.children);
                }
            }
        };
    
        // poliGrpData에서 isNew가 있는 항목을 찾음
        findNewItems(data);
        createCmdData(result, CstDef.BULK_CATEGORY_POLG); 

        // enable이 1이 아닌 항목에 대한 추가 명령 데이터 생성
        const disabledItems = result.filter(item => item.enable !== 1);
        if (disabledItems.length > 0) {
            createDisableCmdData(disabledItems, CstDef.BULK_CATEGORY_POLG);
        }

        console.log("Updated PolicyGrp CmdData:", result);
    };

    const createCmdData = (data = [], category) => {
        const cmdEntries = data.map((item) => {
            return {
                seq_id: SEQ_ID++, // 데이터 순서값
                action: CstDef.NEW_BULK_ACTION, // 생성 작업
                category: category, // 폴리시 그룹 또는 정책 데이터 카테고리
                content: `label: ${item.label}, id: ${item.id}, parent_id: ${item.parent_id}`, // content 값
                info: { data: { id: item.id, label: item.label, parent_id: item.parent_id } }, // info 데이터
                method: CstDef.BULK_METHOD_POST, // 생성에 해당하는 메서드
                msg: "", // 메시지는 빈 문자열로 유지
                result: CstDef.BULK_PROC_DEFAULT // 기본 처리 상태
            };
        });
    
        // 기존 cmdData에 추가
        setCmdData((prevData) => [...prevData, ...cmdEntries]);
        console.log("Updated cmdData:", cmdEntries);
    };
    
    const createDisableCmdData = (data = [], category) => {
        const disableEntries = data.map((item) => {
            return {
                seq_id: SEQ_ID++, // 데이터 순서값, 기존의 마지막 seq_id에 이어짐
                action: CstDef.NEW_BULK_ACTION_ENABLE, // 비활성화 작업
                category: category, // 카테고리
                content: `비활성 ${item.label}(${item.id}). id_list: ${item.id}`, // 비활성화에 대한 content
                info: { data: { id: item.id, label: item.label, id_list: [String(item.id)] } }, // 비활성화 대상 ID 정보
                method: CstDef.BULK_METHOD_PUT, // 수정 메서드
                msg: "", // 메시지는 빈 문자열로 유지
                result: CstDef.BULK_PROC_DEFAULT // 기본 처리 상태
            };
        });
        
        // cmdData에 disable 명령 추가
        setCmdData((prevData) => [...prevData, ...disableEntries]);
        console.log("Updated Disable CmdData:", disableEntries);
    };

    const createPolicyCmdData = (data = []) => {
        const policyEntries = data.map((item) => {
            return {
                seq_id: SEQ_ID++, // SEQ_ID 계속 증가
                action: CstDef.NEW_BULK_ACTION, // 생성 작업
                category: CstDef.BULK_CATEGORY_POL, // 정책 데이터 카테고리
                content: `svc_policy_nm: ${item.name}, svc_policy_id: ${null}, chain: ${item.chain}, ` +
                         `src_ip: ${item.src_ip}, src_prfx_len: ${item.src_prfx_len}, src_port: ${item.src_port}, src_port_end: ${item.src_port_end}, ` +
                         `dest_ip: ${item.dst_ip}, dest_prfx_len: ${item.dst_prfx_len}, dest_port: ${item.dst_port}, dest_port_end: ${item.dst_port_end}, ` +
                         `protocol_type: ${item.protocol}, target: ${0}`, // content 값 설정
                info: {
                    data: {
                        svc_policy_nm: item.name,
                        svc_policy_id: null,
                        chain: item.chain,
                        src_ip: item.src_ip,
                        src_prfx_len: item.src_prfx_len,
                        src_port: item.src_port,
                        src_port_end: item.src_port_end,
                        dest_ip: item.dst_ip,
                        dest_prfx_len: item.dst_prfx_len,
                        dest_port: item.dst_port,
                        dest_port_end: item.dst_port_end,
                        protocol_type: item.protocol,
                        target: 0,
                    }
                },
                method: CstDef.BULK_METHOD_POST, // 생성에 해당하는 메서드
                msg: "", // 메시지는 빈 문자열로 유지
                result: CstDef.BULK_PROC_DEFAULT // 기본 처리 상태
            };
        });
    
        // 기존 cmdData에 추가
        setCmdData((prevData) => [...prevData, ...policyEntries]);
        console.log("Updated Policy CmdData:", policyEntries);
    };

    const mapCmdData = (data) => {
        // 필요한 seq_id 시작 값을 설정합니다.
        let seq_id = SEQ_ID; // SEQ_ID는 이전 데이터 생성 이후의 마지막 값을 사용해야 합니다.
    
        // policyData의 각 항목을 순회하며 polg_name 관련 id 값을 확인하고 맵핑 명령을 생성
        const mapEntries = data.flatMap((item) => {
            // 맵핑할 polg_name과 id 값을 추출합니다.
            const mappings = [
                { polg_name: item.polg_name1, polg_id: item.polg_name1_id, pol_name: item.name, pol_id: 0 },
                { polg_name: item.polg_name2, polg_id: item.polg_name2_id, pol_name: item.name, pol_id: 0 },
                { polg_name: item.polg_name3, polg_id: item.polg_name3_id, pol_name: item.name, pol_id: 0 },
                { polg_name: item.polg_name4, polg_id: item.polg_name4_id, pol_name: item.name, pol_id: 0 },
            ];
    
            // 유효한 id가 있는 경우에만 맵핑 엔트리를 생성합니다.
            return mappings
                .filter(mapping => mapping.polg_id !== -1) // 유효한 polg_id만 필터링
                .map(mapping => ({
                    seq_id: seq_id++, // 증가된 seq_id
                    action: CstDef.NEW_BULK_ACTION_MAP_ITEM, // 맵핑 작업
                    category: CstDef.BULK_CATEGORY_POLG, // 정책 그룹 카테고리
                    content: `MAP ${mapping.pol_name}(${mapping.pol_id}) to ${mapping.polg_name}(${mapping.polg_id}). policy_ids:`, // 설명 텍스트
                    info: {
                        data: {
                            policy_ids: [], // 정책 ID 리스트
                            pol_name: mapping.pol_name,
                            pol_id: mapping.pol_id,
                            polg_name: mapping.polg_name,
                            polg_id: mapping.polg_id,
                        }
                    },
                    method: CstDef.BULK_METHOD_PUT, // 맵핑 작업의 메서드
                    msg: "정책 ID 업데이트 대기중", // 메시지
                    result: CstDef.BULK_PROC_DEFAULT // 기본 처리 상태
                }));
        });
    
        // cmdData에 맵핑 명령 추가
        setCmdData((prevData) => [...prevData, ...mapEntries]);
        console.log("Updated Mapping CmdData:", mapEntries);
    };

    const getCategoryLabel = (category) => {
        const foundCategory = SpnType.AllBulkCategoryList.find(item => item.value === category);
        return foundCategory ? foundCategory.label : category;
    };

    const getMethodLabel = (method) => {
        const foundMethod = SpnType.AllBulkMethodList.find(item => item.value === method);
        return foundMethod ? foundMethod.label : method;
    };

    const getProcLabel = (result) => {
        const foundProc = SpnType.AllBulkProcList.find(item => item.value === result);
        return foundProc ? foundProc.label : result;
    };


    const handleApply = async () => {
        console.log("CmdData:", cmdData);

        // 관련된 cmdData 항목 업데이트: policyData의 그룹 정보 수에 따라 매핑
        // policyData의 그룹 정보 수 배열 생성
        const groupCounts = policyData.map(policy => {
            const groups = ["polg_name1", "polg_name2", "polg_name3", "polg_name4"];
            return groups.reduce((count, group) => {
                return policy[`${group}_id`] !== -1 ? count + 1 : count;
            }, 0);
        });
        console.log("Group Counts:", groupCounts);

        let policyIndex = 0;

        const policyIds = [];
    
        // 조건 1에 해당하는 항목들만 순차적으로 실행
        for (const entry of cmdData.filter(entry => entry.category === CstDef.BULK_CATEGORY_POLG && entry.method === CstDef.BULK_METHOD_POST && entry.action === CstDef.NEW_BULK_ACTION)) {
            let sendData = entry.info.data;
            try {
                const response = await api.post(API_GRP_URL + '/', sendData);
                if (response.data) {
                    console.log("success", response.data);
                    entry.result = CstDef.BULK_PROC_SUCCESS;
                }
            } catch (error) {
                console.error("Error creating:", error);
                entry.result = CstDef.BULK_PROC_FAIL;
                setHasDefaultResult(true);
            }
        }
    
        // 조건 2에 해당하는 항목들만 순차적으로 실행
        for (const entry of cmdData.filter(entry => entry.category === CstDef.BULK_CATEGORY_POLG && entry.method === CstDef.BULK_METHOD_PUT && entry.action === CstDef.NEW_BULK_ACTION_ENABLE)) {
            let sendData = entry.info.data;
            try {
                const response = await api.put(API_GRP_URL + '/disable', sendData);
                if (response.data) {
                    console.log("Disabled:", sendData);
                    entry.result = CstDef.BULK_PROC_SUCCESS;
                } else {
                    throw new Error('Failed to disable policy group');
                }
            } catch (error) {
                console.error("Error disabling:", error);
                entry.result = CstDef.BULK_PROC_FAIL;
                setHasDefaultResult(true);
            }
        }
    
        // 조건 3에 해당하는 항목들만 순차적으로 실행
        for (const entry of cmdData.filter(
            entry => entry.category === CstDef.BULK_CATEGORY_POL && entry.method === CstDef.BULK_METHOD_POST && entry.action === CstDef.NEW_BULK_ACTION
        )) {
            let sendData = entry.info.data;
            console.log("Policy 생성 Data", sendData);

            try {
                const response = await api.post(API_POL_URL + '/', sendData);
                const policyId = response.data?.message;
                if (policyId) {
                    entry.content = entry.content.replace("svc_policy_id: null", `svc_policy_id: ${policyId}`);
                    entry.info.data.svc_policy_id = policyId;
                    entry.result = CstDef.BULK_PROC_SUCCESS;
                    entry.msg = `정책 ID: ${policyId}`;

                    // policyId 값을 저장해 조건 4에서 사용할 준비
                    policyIds.push(policyId);
                } else {
                    throw new Error('Failed to create policy');
                }
            } catch (error) {
                console.error("Error creating policy:", error);
                entry.result = CstDef.BULK_PROC_FAIL;
                setHasDefaultResult(true);
            }

            // 관련된 cmdData 항목 업데이트: 필요한 조건을 만족하는 항목만 필터링하여 처리
        }

    
        // 조건 4: 그룹 매핑 - 생성된 policyId 값을 groupCounts에 따라 적용
        let entryIndex = 0;
        for (let i = 0; i < groupCounts.length; i++) {
            const count = groupCounts[i];
            const currentPolicyId = policyIds[policyIndex];

            // 조건 4에 해당하는 entry 중 groupCounts[i] 만큼의 entry에 policyId를 적용
            for (let j = 0; j < count; j++) {
                const entry = cmdData.filter(entry =>
                    entry.category === CstDef.BULK_CATEGORY_POLG &&
                    entry.method === CstDef.BULK_METHOD_PUT &&
                    entry.action === CstDef.NEW_BULK_ACTION_MAP_ITEM
                )[entryIndex];

                if (entry) {
                    entry.content = entry.content.replace(
                        `MAP ${entry.info.data.pol_name}(0)`,
                        `MAP ${entry.info.data.pol_name}(${currentPolicyId})`
                    ).replace("policy_ids:", `policy_ids: (${currentPolicyId})`);
                    entry.info.data.pol_id = currentPolicyId;
                    entry.info.data.policy_ids = [String(currentPolicyId)];
                    entry.msg = '';
                }

                try{
                    const response = await api.put(API_GRP_URL + '/' + String(entry.info.data.polg_id) + '/policies', entry.info.data);
                    if (response.data) {
                        console.log(response.data);
                        console.log("Mapped:", entry.info.data);
                        entry.result = CstDef.BULK_PROC_SUCCESS;
                        //setHasDefaultResult(true);
                    } else {
                        throw new Error('Failed to map policy to policy group');
                    }
                } catch (error) {
                    entry.result = CstDef.BULK_PROC_FAIL;
                    setHasDefaultResult(true);
                }
                entryIndex++;
            }
            policyIndex++;
        }
    
        // cmdData 상태 업데이트
        setCmdData([...cmdData]);
        //setHasDefaultResult(true);
        //hasDefaultResult 값이 true일 때만 allPass 설정
        if (!hasDefaultResult) {
            setAllPass(true);
        }
    };
    
    const setRollback = () => {
        console.log("CmdData:", cmdData);

        SEQ_ID = 1;

        // 1. result 값이 CstDef.BULK_PROC_SUCCESS인 항목만 필터링
        const filteredData = cmdData
        .filter(item => item.result === CstDef.BULK_PROC_SUCCESS)
        .reverse() // 2. 필터링된 데이터 역순 정렬
        .map(item => ({
            ...item,
            method: item.method === CstDef.BULK_METHOD_POST ? CstDef.BULK_METHOD_DELETE : CstDef.BULK_METHOD_PUT, // 3. method가 POST인 경우 DELETE로, PUT인 경우 POST로 변경
            seq_id: SEQ_ID++, // 3. SEQ_ID를 1부터 시작하여 각 항목에 할당
            result: CstDef.BULK_PROC_DEFAULT, // 4. result 값을 CstDef.BULK_PROC_DEFAULT로 변경
            action: item.action === CstDef.NEW_BULK_ACTION ? CstDef.NEW_BULK_ACTION_IMPORT_DELETE 
            : item.action === CstDef.NEW_BULK_ACTION_MAP_ITEM 
            ? CstDef.NEW_BULK_ACTION_UNMAP_ITEM 
            : item.action === CstDef.NEW_BULK_ACTION_ENABLE
            ? CstDef.NEW_BULK_ACTION_ENABLE 
            : item.action, // action이 DISABLE인 경우 ENABLE로 변경, 그 외는 그대로 유지
            content: item.content.replace("MAP", "UNMAP")
                                 .replace("비활성", "활성"), // 6. content 값의 MAP을 UNMAP으로 변경
        }));

        // 4. cmdData 상태 업데이트
        setCmdData(filteredData); 
        console.log("롤백 하려는 데이터:", filteredData);
        setIsRollbackReady(true);
    }

    const handleRollback = async () => {
        // 조건 4에 해당하는 항목들만 순차적으로 실행
        for (const entry of cmdData.filter(entry => entry.category === CstDef.BULK_CATEGORY_POLG && entry.method === CstDef.BULK_METHOD_PUT && entry.action === CstDef.NEW_BULK_ACTION_UNMAP_ITEM)) {
            let sendData = entry.info.data;

            console.log("Unmap Data:", sendData);

            try {
                const response = await api.put(API_GRP_URL + '/' + String(sendData.polg_id) + '/policies_delete', sendData);
                if (response.data) {
                    console.log("Rollbacked:", sendData);
                    entry.result = CstDef.BULK_PROC_SUCCESS;
                } else {
                    throw new Error('Failed to rollback policy group mapping');
                }
            } catch (error) {
                console.error("Error rollbacking:", error);
                entry.result = CstDef.BULK_PROC_FAIL;
            }
        }

        // 조건 3에 해당하는 항목들만 순차적으로 실행
        for (const entry of cmdData.filter(entry => entry.category === CstDef.BULK_CATEGORY_POL && entry.method === CstDef.BULK_METHOD_DELETE && entry.action === CstDef.NEW_BULK_ACTION_IMPORT_DELETE)) {
            let sendData = entry.info.data;
            try {
                const response = await api.delete(API_POL_URL + '/' + String(sendData.svc_policy_id));
                if (response.data) {
                    console.log("Rollbacked:", sendData);
                    entry.result = CstDef.BULK_PROC_SUCCESS;
                } else {
                    throw new Error('Failed to rollback policy');
                }
            } catch (error) {
                console.error("Error rollbacking:", error);
                entry.result = CstDef.BULK_PROC_FAIL;
            }
        }

        // 조건 2에 해당하는 항목들만 순차적으로 실행
        for (const entry of cmdData.filter(entry => entry.category === CstDef.BULK_CATEGORY_POLG && entry.method === CstDef.BULK_METHOD_PUT && entry.action === CstDef.NEW_BULK_ACTION_ENABLE)) {
            let sendData = entry.info.data;

            console.log("Enable Data:", sendData);

            try {
                const response = await api.put(API_GRP_URL + '/enable', sendData);
                if (response.data) {
                    console.log("Enabled:", sendData);
                    entry.result = CstDef.BULK_PROC_SUCCESS;
                } else {
                    throw new Error('Failed to disable policy group');
                }
            } catch (error) {
                console.error("Error enabling:", error);
                entry.result = CstDef.BULK_PROC_FAIL;
            }
        }
    
        // 조건 1에 해당하는 항목들만 순차적으로 실행
        for (const entry of cmdData.filter(entry => entry.category === CstDef.BULK_CATEGORY_POLG && entry.method === CstDef.BULK_METHOD_DELETE && entry.action === CstDef.NEW_BULK_ACTION_IMPORT_DELETE)) {
            let sendData = entry.info.data;
            try {
                const response = await api.delete(API_GRP_URL + '/' + String(sendData.id));
                if (response.data) {
                    console.log("success", response.data);
                    entry.result = CstDef.BULK_PROC_SUCCESS;
                }
                else {
                    throw new Error('Failed to rollback policy group');
                }
            } catch (error) {
                console.error("Error rollbacking:", error);
                entry.result = CstDef.BULK_PROC_FAIL;
            }
        }
    
        // cmdData 상태 업데이트
        setCmdData([...cmdData]);
        setHasDefaultResult(true);
        setIsRollbackReady(false);
        setAllPass(true);
    }

    return (
        <Dialog
            open={show}
            onClose={onHide}
            aria-labelledby="draggable-dialog-title"
            PaperProps={{
                sx: {
                  width: 'auto', // 원하는 너비로 설정
                  minWidth: '1000px', // 최소 너비 설정
                  maxWidth: 'none', // 기본 maxWidth 제한을 해제
                  height: '90vh', // 원하는 높이로 설정
                },
            }}
        >
            <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px', fontWeight:'bold', padding:'8px 24px !important'}}>
                Command List
            </DialogTitle>
            <DialogContent sx={{padding:'16px'}}>
                <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'auto'}}>
                    <Table>
                        <TableHead sx={{borderBottom:'2px solid #dddddd'}}>
                            <TableRow>
                                <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>순서</TableCell>
                                <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>카테고리</TableCell>
                                <TableCell sx={{padding:'4px 8px 4px 16px', fontWeight:600, fontSize:'12px', whiteSpace:'nowrap'}}>Method</TableCell>
                                <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>내용</TableCell>
                                <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>결과</TableCell>
                                <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>메시지</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                        {displayedData.length > 0 ? (
                            displayedData.map((entry) => (
                                <TableRow
                                    key={entry.seq_id}
                                    sx={{
                                        '&:hover': {
                                            backgroundColor: '#F7F7F7',
                                        }
                                    }}
                                >
                                    <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{entry.seq_id}</TableCell>
                                    <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{getCategoryLabel(entry.category)}</TableCell>
                                    <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{getMethodLabel(entry.method)}</TableCell>
                                    <CustomTooltip 
                                        title={entry.content} 
                                        placement="bottom"
                                        PopperProps={{
                                            modifiers: [
                                            {
                                                name: 'offset',
                                                options: {
                                                offset: [0, -15], // 수평 방향으로는 0, 수직 방향으로는 -10 조정
                                                },
                                            }]
                                        }}
                                    >
                                        <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace: 'nowrap', 
                                            overflow: 'hidden', 
                                            textOverflow: 'ellipsis', 
                                            maxWidth: '300px' }}>{entry.content}</TableCell>
                                    </CustomTooltip>
                                    <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>
                                        <div style={{
                                                backgroundColor: getProcLabel(entry.result) === '성공' ? '#00C853' : getProcLabel(entry.result) === '실패' ? '#CE0000' : 'inherit',
                                                color: getProcLabel(entry.result) === '성공' || getProcLabel(entry.result) === '실패' ? '#FFFFFF' : 'inherit', // 텍스트 색상
                                                padding: '1px 0px', // 내부 여백 추가
                                                whiteSpace:'nowrap'
                                        }}>
                                            {getProcLabel(entry.result)}
                                        </div>
                                    </TableCell>
                                    <TableCell sx={{padding:'4px 8px 4px 16px', fontSize:'12px', whiteSpace:'nowrap'}}>{entry.msg}</TableCell>
                                </TableRow>
                            ))
                        ) : (
                                <TableRow>
                                    <TableCell colSpan={3} style={{ textAlign: 'left', padding:'4px 10px', borderBottom:'none' }}>
                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                {cmdData.length > 0 && (
                    <>
                        <Divider />
                        <div style={{maxHeight:'30px', display: 'flex', justifyContent: 'right', alignItems: 'center', flexWrap: 'nowrap'}}>
                            <TablePagination
                                sx={{
                                    width: 'auto',
                                    '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                        overflowX: 'hidden',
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
                                count={cmdData.length}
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
                    </>
                )}
            <Divider />
            </DialogContent>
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
                {hasDefaultResult ? (
                    <>
                        {!isRollbackReady ? (
                            <Button onClick={setRollback} color="primary" variant="contained" sx={{ backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' } }}>
                                롤백 명령리스트 생성
                            </Button>
                        ) : (
                            <Button onClick={handleRollback} color="primary" variant="contained" sx={{ backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' } }}>
                                롤백 명령리스트 수행
                            </Button>
                        )}
                    </>
                ) : (
                    <Button onClick={handleApply} color="primary" variant="contained" sx={{ backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' }}}
                        disabled={allPass}
                    >
                        명령리스트 수행
                    </Button>
                )}
                <Button
                    onClick={handleClose}
                    color="primary"
                    variant="contained"
                    sx={{backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' }}}
                >
                    종료
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default BackupPolicyCmd;