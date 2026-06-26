import React, { useEffect, useMemo, useState } from 'react';
import * as CvtStr from '../../../../src/commons/ConvertValStr';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Modal, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from '@mui/material';
import { Table } from 'react-bootstrap';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CvtPolg from '../../bulk_cmd/convert/pol/ConvertPolicyGroupCmd';
import * as Chk from '../../../commons/CheckValue';
import * as CstDef from '../../../commons/CstDef';
import * as CvtSys from '../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';


const PriorityItemCard = ({ show, onHide, SelectedPolicyGroupID, SelectedPolicyGroupLabel, onRefresh }) => {
    const [policyGroupList, setPolicyGroupList] = useState([]);
    const [open, setOpen] = useState(false);
    const [currentIndex, setCurrentIndex] = useState('');
    const [tempPriority, setTempPriority] = useState('');

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    // 우선순위 유효성 검사 함수
    const checkPriority = (value) => {
        return value >= 1 && value <= policyGroupList.length;
    };

    // 다이얼로그 열기/닫기 핸들러
    const handleClickOpen = (number) => {
        setTempPriority(number);
        setCurrentIndex(number-1);
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const handleDragEnd = (result) => {
        if (!result.destination) return; // 드롭 위치가 없다면 종료

        const items = Array.from(policyGroupList);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        setPolicyGroupList(items);
    };

    // 모달 스타일 설정
    const style = useMemo(() => ({
        width: 1100,
        height: 'auto', // 높이를 자동으로 조정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const getPolicesInGroup = async (groupId) => {
        const protoList = await getProtocolInfo();
        let cmd = CvtPolg.getPolgShowMapPolToBulkCmd(groupId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            updateShowPoliesData(ret.data, protoList);
        }
    }

    const getProtocolInfo = async () => {
        let cmd = CvtSys.getSysSetAvailableProtoToBulkCmd('svc_policy');
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }

        if (ret.data) {
            return ret.data;
        }
        return [];
    }

    const updateShowPoliesData = (data, protoList) => {
        let dummyData = [];
        let priority = 1;
        for (let row of data) {
            let temp = {};
            temp = row;
            temp.priority = priority++;
            temp.chain_str = CvtStr.getChainToStr(row.chain);
            temp.intf_str =
                CvtStr.getChainIntfToStr(temp.intf_in) +
                '/' +
                CvtStr.getChainIntfToStr(temp.intf_out);
            temp.src_ip_str = CvtStr.getIpPrefixStrToStr(row.src_ip);
            temp.src_port_str = CvtStr.getPortRangeStrToStr(row.src_port);
            temp.dest_ip_str = CvtStr.getIpPrefixStrToStr(row.dest_ip);
            temp.dest_port_str = CvtStr.getPortRangeStrToStr(row.dest_port);
            temp.protocol_type_str = protoList.find(p => p.proto_num == row.ProtocolType)?.name || row.ProtocolType;
            temp.target_str = CvtStr.getActionToStr(row.Target);
            if (row.enable != null) {
                temp.enable = row.enable;
            } else {
                temp.enable = CstDef.MODE_ENABLE;
            }
            dummyData.push(temp);
        }
        setPolicyGroupList(dummyData);
    }

    const updatePriority = () => {
        // targetIndex: 사용자가 새로 설정한 목표 인덱스 위치 (1부터 시작하므로 1을 뺀다)
        const targetIndex = parseInt(tempPriority, 10) - 1; // 문자열을 숫자로 변환, 1을 빼서 배열 인덱스에 맞춤
    
        // 유효성 검사: targetIndex가 숫자인지 확인하고, 배열 범위 내에 있는지 확인
        if (isNaN(targetIndex) || targetIndex < 0 || targetIndex >= policyGroupList.length) {
            console.error("유효하지 않은 우선순위입니다.");
            return;
        }
    
        console.log('Temp priority (new index):', targetIndex);
        console.log('Current index (current item location):', currentIndex);
    
        // 항목이 현재 위치와 다른 곳으로 이동해야 한다면
        if (currentIndex !== -1 && currentIndex !== targetIndex) {
            // 정책 그룹 리스트의 복사본을 생성하여 변경 작업을 수행
            const changePriority = [...policyGroupList];
    
            // 현재 위치에서 항목 제거
            const [movedItem] = changePriority.splice(currentIndex, 1);
            // 새 위치에 항목 삽입
            changePriority.splice(targetIndex, 0, movedItem);
    
            // 상태 업데이트
            setPolicyGroupList(changePriority);
            console.log('Updated list after change:', changePriority);
        } else {
            console.log("항목이 이미 그 위치에 있습니다.");
        }
    
        // 다이얼로그 닫기
        setOpen(false);
    };

    const handleCancleButton = () => {
        onHide();
    }

    const updatePriorityToGroup = async () => {
        if (policyGroupList.length === 0) {
            return;
        }

        const svc_tree_map_list = [];
        let idx = 1;

        for (let row of policyGroupList) {
            svc_tree_map_list.push({
                tree_id : Number(SelectedPolicyGroupID),
                svc_policy_id : row.svc_policy_id,
                apply_sort : idx
            });
            idx++;
        }

        const sendData = {
            svc_tree_map_list : svc_tree_map_list
        }

        console.log(sendData);

        let cmdList = [];
        let cmd = CvtPolg.getPolgPrioPolToBulkCmd(SelectedPolicyGroupLabel, SelectedPolicyGroupID, sendData);

        cmdList.push(cmd);
        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const cmdListClose = () => {
        setCmdData([]);
        setModalBulkCmd(false);

        onHide();
        onRefresh();
    }

    useEffect(() => {
        if (show) {
            getPolicesInGroup(SelectedPolicyGroupID);
        }
    }, [show, SelectedPolicyGroupID]);

    return (
        <Modal
            open={show}
            onClose={onHide}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center', // Flexbox를 사용하여 중앙 정렬
            }}
        >
            <Box sx={style}>
                <div style={{
                    display: 'flex', 
                    flexDirection: 'column', // 자식 요소를 세로로 정렬
                    height: '100%', // 박스 내부 높이를 100%로 설정하여 모든 내용을 감싸도록 조정
                    borderRadius: '7px'
                }}>
                    <div style={{
                        display: 'flex', 
                        justifyContent: 'left', 
                        alignItems: 'center',
                        backgroundColor: '#171C61', 
                        color: 'white', 
                        borderRadius: '7px 7px 0 0', 
                        height: '60px',
                    }}>
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                            정책 그룹 내 정책 우선순위 변경
                        </div>
                    </div>
                    <div style={{ padding: '16px 16px 0px 16px', overflowY: 'auto' }}>
                        <DragDropContext onDragEnd={handleDragEnd}>
                            <TableContainer>
                                <Table width="100%">
                                    <TableHead>
                                        <TableRow sx={{ maxHeight:'20px' }}>
                                            {/* Priority, ID, 이름, Action, Go To는 세로로 병합 */}
                                            <TableCell
                                                align="left"
                                                rowSpan={2}
                                                sx={{
                                                    width: '80px',
                                                    whiteSpace: 'nowrap',
                                                    fontWeight: 'bold',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'white',
                                                    height: '40px', // 병합된 셀 높이 설정
                                                }}
                                            >
                                                Priority
                                            </TableCell>
                                            <TableCell
                                                align="left"
                                                rowSpan={2}
                                                sx={{
                                                    width: '40px',
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'white',
                                                    height: '40px', // 병합된 셀 높이 설정
                                                }}
                                            >
                                                ID
                                            </TableCell>
                                            <TableCell
                                                align="left"
                                                rowSpan={2}
                                                sx={{
                                                    width: '220px',
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'white',
                                                    height: '40px', // 병합된 셀 높이 설정
                                                }}
                                            >
                                                이름
                                            </TableCell>
                                            <TableCell
                                                align="left"
                                                rowSpan={2}
                                                sx={{
                                                    width: '220px',
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'white',
                                                    height: '40px', // 병합된 셀 높이 설정
                                                }}
                                            >
                                                Chain
                                            </TableCell>
                                            <TableCell
                                                align="left"
                                                rowSpan={2}
                                                sx={{
                                                    width: '220px',
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'white',
                                                    height: '40px', // 병합된 셀 높이 설정
                                                }}
                                            >
                                                Interface
                                            </TableCell>

                                            {/* Source, Destination은 colspan 사용 */}
                                            <TableCell
                                                align="left"
                                                colSpan={2}
                                                sx={{
                                                    width: '250px',
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'none',
                                                    height: '20px', // 하위 셀 높이 설정
                                                }}
                                            >
                                                Source
                                            </TableCell>
                                            <TableCell
                                                align="left"
                                                colSpan={2}
                                                sx={{
                                                    width: '250px',
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'none',
                                                    height: '20px', // 하위 셀 높이 설정
                                                }}
                                            >
                                                Destination
                                            </TableCell>

                                            <TableCell
                                                align="left"
                                                colSpan={1}
                                                sx={{
                                                    width: '100px',
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'none',
                                                    height: '20px', // 하위 셀 높이 설정
                                                }}
                                            >
                                                Protocol
                                            </TableCell>

                                            {/* 나머지 세로 병합 */}
                                            <TableCell
                                                align="left"
                                                rowSpan={2}
                                                sx={{
                                                    width: '100px',
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'white',
                                                    height: '40px', // 병합된 셀 높이 설정
                                                }}
                                            >
                                                Action
                                            </TableCell>
                                            <TableCell
                                                align="left"
                                                rowSpan={2}
                                                sx={{
                                                    width: '100px',
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'white',
                                                    height: '40px', // 병합된 셀 높이 설정
                                                }}
                                            >
                                                Go To
                                            </TableCell>
                                        </TableRow>

                                        {/* 하위 헤더를 추가하는 두 번째 행 */}
                                        <TableRow>
                                            <TableCell
                                                align="left"
                                                sx={{
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'white',
                                                    height: '20px', // 하위 셀 높이 설정
                                                }}
                                            >
                                                IP
                                            </TableCell>
                                            <TableCell
                                                align="left"
                                                sx={{
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'white',
                                                    height: '20px', // 하위 셀 높이 설정
                                                }}
                                            >
                                                PORT
                                            </TableCell>
                                            <TableCell
                                                align="left"
                                                sx={{
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'white',
                                                    height: '20px', // 하위 셀 높이 설정
                                                }}
                                            >
                                                IP
                                            </TableCell>
                                            <TableCell
                                                align="left"
                                                sx={{
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'white',
                                                    height: '20px', // 하위 셀 높이 설정
                                                }}
                                            >
                                                PORT
                                            </TableCell>
                                            <TableCell
                                                align="left"
                                                sx={{
                                                    fontWeight: 'bold',
                                                    whiteSpace: 'nowrap',
                                                    padding: '2px 10px',
                                                    fontSize: '14px',
                                                    borderBottom: 'white',
                                                    height: '20px', // 하위 셀 높이 설정
                                                }}
                                            >
                                                Type
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>

                                    <Droppable droppableId="droppable">
                                        {(provided) => (
                                            <TableBody {...provided.droppableProps} ref={provided.innerRef}>
                                                {policyGroupList.length > 0 ? (
                                                    policyGroupList.map((policy, index) => (
                                                        <Draggable key={policy.svc_policy_id} draggableId={policy.svc_policy_id.toString()} index={index}>
                                                            {(provided, snapshot) => (
                                                                <TableRow
                                                                    ref={provided.innerRef}
                                                                        {...provided.draggableProps}
                                                                        {...provided.dragHandleProps}
                                                                    sx={{
                                                                        backgroundColor: index % 2 === 0 ? '#EEEEEE' : 'white',
                                                                        opacity: 1,  // 드래그 중에도 완전한 투명도로 유지
                                                                        visibility: 'visible',  // 항상 보이도록 설정
                                                                        '&:last-child td, &:last-child th': { border: 0 },
                                                                        zIndex: snapshot.isDragging ? 1500 : 'auto',  // 드래그 중에는 z-index를 높게 설정
                                                                        '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                                            fontSize: '13px',
                                                                            color: //SelectedLabelId === '0' ? "#999999" : 
                                                                                Chk.ChkIsEnable(policy.enable)? "inherit" : "#999999", // '활성'이 아닐 때 글씨색 변경
                                                                            '& > *': { borderBottom: 'unset' }  
                                                                        },
                                                                    }}
                                                                >
                                                                    <TableCell
                                                                        sx={{ whiteSpace: 'nowrap', padding: '2px 10px', borderBottom:'white' }}
                                                                        component="th"
                                                                        scope="row"
                                                                    >
                                                                        {index + 1}
                                                                    </TableCell>
                                                                    <TableCell
                                                                        sx={{ whiteSpace: 'nowrap', padding: '2px 10px', borderBottom:'white' }}
                                                                        align="left"
                                                                    >
                                                                        {policy.svc_policy_id}
                                                                    </TableCell>
                                                                    <TableCell
                                                                        sx={{ whiteSpace: 'nowrap', padding: '2px 10px', borderBottom:'white' }}
                                                                        align="left"
                                                                    >
                                                                        {policy.svc_policy_nm}
                                                                    </TableCell>
                                                                    <TableCell
                                                                        sx={{ whiteSpace: 'nowrap', padding: '2px 10px', borderBottom:'white' }}
                                                                        align="left"
                                                                    >
                                                                        {policy.chain_str}
                                                                    </TableCell>
                                                                    <TableCell
                                                                        sx={{ whiteSpace: 'nowrap', padding: '2px 10px', borderBottom:'white' }}
                                                                        align="left"
                                                                    >
                                                                        {policy.intf_str}
                                                                    </TableCell>
                                                                    <TableCell
                                                                        sx={{ whiteSpace: 'nowrap', padding: '2px 10px', borderBottom:'white' }}
                                                                        align="left"
                                                                    >
                                                                        {policy.src_ip_str}
                                                                    </TableCell>
                                                                    <TableCell
                                                                        sx={{ whiteSpace: 'nowrap', padding: '2px 10px', borderBottom:'white' }}
                                                                        align="left"
                                                                    >
                                                                        {policy.src_port_str}
                                                                    </TableCell>
                                                                    <TableCell
                                                                        sx={{ whiteSpace: 'nowrap', padding: '2px 10px', borderBottom:'white' }}
                                                                        align="left"
                                                                    >
                                                                        {policy.dest_ip_str}
                                                                    </TableCell>
                                                                    <TableCell
                                                                        sx={{ whiteSpace: 'nowrap', padding: '2px 10px', borderBottom:'white' }}
                                                                        align="left"
                                                                    >
                                                                        {policy.dest_port_str}
                                                                    </TableCell>
                                                                    <TableCell
                                                                        sx={{ whiteSpace: 'nowrap', padding: '2px 10px', borderBottom:'white' }}
                                                                        align="left"
                                                                    >
                                                                        {policy.protocol_type_str}
                                                                    </TableCell>
                                                                    <TableCell
                                                                        sx={{ whiteSpace: 'nowrap', padding: '2px 10px', borderBottom:'white' }}
                                                                        align="left"
                                                                    >
                                                                        {policy.target_str}
                                                                    </TableCell>
                                                                    <TableCell
                                                                        sx={{ whiteSpace: 'nowrap', padding: '2px 10px', borderBottom:'white' }}
                                                                        align="left"
                                                                    >
                                                                        <Button
                                                                            variant="contained"
                                                                            sx={{
                                                                                height:'25px',
                                                                                margin:'0px 0px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                                                            }}
                                                                            onClick={() => handleClickOpen(index + 1)}
                                                                        >
                                                                            이동
                                                                        </Button>
                                                                    </TableCell>
                                                                </TableRow>
                                                            )}
                                                        </Draggable>
                                                    ))
                                                    ) : (
                                                    <TableRow>
                                                        <TableCell colSpan={9} align="center">
                                                        데이터가 없습니다.
                                                        </TableCell>
                                                    </TableRow>
                                                    )}
                                                {provided.placeholder}
                                            </TableBody>
                                        )}
                                    </Droppable>
                                </Table>
                            </TableContainer>
                        </DragDropContext>
                        
                        <Dialog open={open} onClose={handleClose} maxWidth="xs">
                            <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white' }}>
                            우선순위 변경
                            </DialogTitle>
                            <DialogContent>
                            <Box mt={2}>
                                <TextField
                                    fullWidth
                                    variant="standard"
                                    label={`우선순위 범위: 1 ~ ${policyGroupList.length}`}
                                    value={tempPriority}
                                    onChange={(e) => setTempPriority(e.target.value)}
                                    helperText={!checkPriority(tempPriority) ? "유효하지 않은 우선순위입니다." : ""}
                                    error={!checkPriority(tempPriority)}
                                />
                            </Box>
                            </DialogContent>
                            <DialogActions sx={{
                                display: 'flex',            // Flexbox 사용
                                justifyContent: 'center',   // 가로 가운데 정렬
                                alignItems: 'center'        // 세로 가운데 정렬
                            }}>
                                <Button onClick={handleClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                                    취소
                                </Button>
                                <Button
                                    onClick={updatePriority}
                                    color="primary"
                                    variant="contained"
                                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    disabled={!checkPriority(tempPriority)}
                                >
                                    변경
                                </Button>
                            </DialogActions>
                        </Dialog>
                    </div>
                    <Divider sx={{marginTop:'10px'}}/>
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                        <Button
                            variant="contained"
                            onClick={updatePriorityToGroup}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                        <Button variant="contained" 
                            onClick={handleCancleButton} 
                            sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}
                        >
                            취소
                        </Button>
                        
                        <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                        <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default PriorityItemCard;