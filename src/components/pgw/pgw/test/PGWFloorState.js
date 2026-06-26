import React, { useContext, } from 'react';
import { useEffect } from 'react';
import Box from '@mui/material/Box';
import { Button, Card, Divider,} from '@mui/material';
import { useState } from 'react';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import { TextField, } from '@mui/material';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import {SimpleTreeView, TreeItem} from '@mui/x-tree-view';
import WarningIcon from '@mui/icons-material/Warning';
import { getAllowSetting } from '../../../../service/Service';
import { ProgressContext } from '../../../../actions/ProgressAlert';
import * as CvtStr from '../../../../commons/ConvertValStr';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtDvcg from '../../../bulk_cmd/convert/device/ConvertDeviceGroupCmd';
import * as Chk from '../../../../commons/CheckValue';
import SesstionError from '../../../cards/SesstionError';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';


const PGWFloorState = () => {
    const [AllPGWGroupData, setAllPGWGroupData] = useState([]); // PGW 그룹 데이터
    const [PGWGroupData, setPGWGroupData] = useState([]); // PGW 그룹 데이터
    const [SelectedGroupId, setSelectedGroupId] = useState('');
    const [SelectedPGWGroupData, setSelectedPGWGroupData] = useState({}); // 선택된 VN 그룹 데이터

    //PGW 테이블 관련 변수
    const [SelectedPGW, setSelectedPGW] = useState([]);
    const [SelectedPGWData, setSelectedPGWData] = useState([]); // 그룹 소속 PGW 데이터

    const [userPerm, setUserPerm] = useState(false);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [maxFloorGroup, setMaxFloorGroup] = useState(1);
    const [maxFloor, setMaxFloor] = useState(1);
    const [maxRoom, setMaxRoom] = useState(1);
    const [floorData, setFloorData] = useState([]);
    const [exceptFloorData, setExceptFloorData] = useState([]);

    const [expandedIds, setExpandedIds] = useState(['1']);

    const [floorValue, setFloorValue] = useState(''); // 검색 필드 값
    const [floorSizeData, SetFloorSizeData] = useState(''); // 층당 그룹 크기
    const [roomValue, setRoomValue] = useState(''); // 검색 필드 값

    const { showProgress, hideProgress } = useContext(ProgressContext);

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'floorNum') {
            setFloorValue(value);
        } else if (id === 'roomNum') {
            setRoomValue(value);
        } 
    };

    const createTreeItems = (nodes, depth = 1) => {
        return nodes.map(node => {
            // 깊이 계산: parent_id가 0이면 기본 깊이 2, 그 외는 상위 깊이 + 1
            const currentDepth = node.parent_id === 0 ? 2 : depth + 1;
    
            return (
                <TreeItem
                    key={node.id}
                    itemId={node.id.toString()}
                    label={
                        <div 
                            style={{ display: 'flex', alignItems: 'center', fontSize: '15px' }}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleItemSelectionToggle(e, node.id);
                            }}
                        >
                            {node.enable === 1 ? (
                                node.label
                            ) : (
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        color: '#959595',
                                    }}
                                    onClick={(event) => {
                                        event.stopPropagation(); // 이벤트 전파 중단하여 확장/축소 막기
                                        handleItemSelectionToggle(event, node.id); // 선택 토글 함수 호출
                                    }}
                                >
                                    <LinkOffIcon /> {node.label}
                                </div>
                            )}
                        </div>
                    }
                    depth={currentDepth} // depth 속성 추가
                >
                    {node.children && node.children.length > 0 
                     ? createTreeItems(node.children, currentDepth) // 재귀 호출 시 깊이를 증가
                     : null}
                </TreeItem>
            );
        });
    };
    
    const treeItems = PGWGroupData ? createTreeItems(PGWGroupData, []) : [];

    const findGroupById = (groups, id) => {
        for (const group of groups) {
            if (group.id === id) {
                return group;
            }
            if (group.children) {
                const found = findGroupById(group.children, id);
                if (found) return found;
            }
        }
        return null;
    };

    const handleItemSelectionToggle = (event, itemId) => {
        // 선택된 groupId 업데이트
        setSelectedGroupId(itemId);
        clearForm();
      
        const targetId = Number(itemId);
        console.log('SelectedGroupId:', targetId);
      
        if (itemId === '0') {
            // "전체"를 클릭하면 전체 데이터를 선택된 그룹 데이터로 저장
            setSelectedPGWGroupData(AllPGWGroupData[0]);
            } else if (AllPGWGroupData && AllPGWGroupData.length > 0) {
            // 전체 그룹 배열(AllPGWGroupData)에서 검색
            const selectedData = findGroupById(AllPGWGroupData, targetId);
            if (selectedData) {
                setSelectedPGWGroupData(selectedData);
            } else {
                console.log('No matching group found');
            }
        } else {
            console.error('Invalid data structure or empty data');
        }
    };

    const handleExpandedItemsChange = (event, itemIds) => {
        setExpandedIds(itemIds);
    };

    const getAllPGWGroupData = async () => {
        let cmd = CvtDvcg.getDvcgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const data = ret.data;
            console.log(data);
            setAllPGWGroupData(data);

            // 전체 데이터에서 최상위 그룹(예: "전체")의 children만 추출
            if (data.length > 0 && data[0].children) {
                setPGWGroupData(data[0].children);
            } else {
                setPGWGroupData([]);
            }
        
            // 이후 기존의 expandedIds 설정 등 나머지 로직...
            const ids = ['0']; // 초기에는 '0'만 확장
            const calculateDepth = (node, depth = 1) => {
                if (node.parent_id === 1) depth = 2; // 루트 레벨 노드의 깊이 설정
                if (node.children && node.children.length > 0) {
                    if (depth <= 2) ids.push(node.id.toString()); // 깊이가 2 이하인 경우에만 추가
                    node.children.forEach(child => calculateDepth(child, depth + 1));
                }
            };
            data.forEach(row => calculateDepth(row));
            setExpandedIds(ids); // 한 번에 모든 필요한 ID를 상태에 설정
        
            setSelectedGroupId(4); // 항상 선택된 groupId를 업데이트
            const targetId = Number(4);
        
            // children을 추출했으므로, now allPGWGroupData가 children 배열이어야 함.
            if (data[0].children && data[0].children.length > 0) {
                const selectedData = findGroupById(data[0].children, targetId);
                if (selectedData) {
                    setSelectedPGWGroupData(selectedData); // 선택된 그룹 데이터를 상태에 저장
                } else {
                    console.log('No matching group found');
                }
            } else {
                console.error('Invalid data structure or empty children');
            }
        } else {
            setPGWGroupData([]);
        }
    }

    const getPGWinGroupData = async () => {
        if (!SelectedGroupId) return; // SelectedGroupId가 없으면 요청을 보내지 않음

        let cmd = CvtDvcg.getDvcgShowMapDvcToBulkCmd(SelectedGroupId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if (ret.data !== null) {
                const data = updateShowPgwData(ret.data);

                if (SelectedGroupId === '1') {
                    return;
                } else {
                    setSelectedPGWData(data);
                }
            }
        } else {
            setSelectedPGWData([]);
        }

        setSelectedPGW([]); // 선택된 PGW 초기화
    };

    const updateShowPgwData = (recvData) => {
        // console.log(recvData);
        let dummyData = [];

        for (let row of recvData) {
            let val = {};
            let temp = {};
            temp = { ...row };
            temp.dvc_tp_str = CvtStr.getDvcTpToStr(row.dvc_tp);
            temp.sys_sts_str = CvtStr.getSysStsToStr(row.enable, row.sys_sts);
            temp.alive_str = CvtStr.getAliveToStr(row.enable, row.alive);

            val = getTunnelStatusCntToStr(
                row.enable,
                row.sys_sts,
                row.tunnel_up,
                row.tunnel_down,
                row.tunnel_updown
            );
            temp.tnl_sts_cnt_str = val.str;
            temp.tnl_sts = val.sts;

            val = getIdeviceStatusCntToStr(
                row.enable,
                row.idevice_list,
                row.sys_sts
            );
                temp.idevice_sts_cnt_str = val.str;
                temp.idevice_sts = val.sts;
                temp.net_op_mode_str = CvtStr.getNetOpModeToStr(row.net_op_mode);
            if (row.enable != null) {
                temp.enable = row.enable;
            } else {
                temp.enable = CstDef.MODE_ENABLE;
            }
            dummyData.push(temp);
        }

        return dummyData;
    };

    const getTunnelStatusCntToStr = (enable, sys_sts, up, down, updown) => {
        let sts = 0;
        let str = '';
        let tot_cnt = 0;
        let up_cnt = Number(up); // `up_cnt`는 `up` 인자로부터 값이 할당되어야 함
        let down_cnt = Number(down); // `down_cnt`는 `down` 인자로부터 값이 할당되어야 함
    
        tot_cnt = up_cnt + down_cnt; // `up_cnt`와 `down_cnt`의 합계를 계산
    
        if (Chk.ChkIsEnable(enable) && Chk.ChkIsSysOn(sys_sts)) {
            if (updown === 1) {
                sts = 0;
            } else if (updown === 2) {
                sts = 1;
            }
            str = `${up_cnt}/${down_cnt}/${tot_cnt}`; // Template literals로 문자열을 결합
        } else {
            sts = 2;
            str = `-/-/${tot_cnt}`;
        }
    
        return { str, sts };
    }

    const getIdeviceStatusCntToStr = (enable, list, sys_sts) => {
        // sts: 0(norm), 1(down), 2(disable only), 3(통신 off)
        let sts = 0;
        let str = '';
        let tot_cnt = 0;
        let up_cnt = 0;
        let down_cnt = 0;
        let dis_cnt = 0;
        // tot_cnt = list.length;
        for (let item of list) {
            if (Chk.ChkIsEnable(item.enable) !== true) {
                continue;
            }

            if (Chk.ChkIsIotMon(item.monitoring)) {
                if (Chk.ChkIsIotAlive(item.alive)) {
                    up_cnt++;
                } else {
                    down_cnt++;
                }
            } else {
                dis_cnt++;
            }
        }
        tot_cnt = up_cnt + down_cnt + dis_cnt;

        if (Chk.ChkIsEnable(enable) && Chk.ChkIsSysOn(sys_sts)) {
            if (up_cnt === 0 && down_cnt === 0) {
                sts = 2;
            } else if (down_cnt) {
                sts = 1;
            } else {
                sts = 0;
            }
            str =
            String(up_cnt) +
            '/' +
            String(down_cnt) +
            '/' +
            String(dis_cnt) +
            '/' +
            String(tot_cnt);
        } else {
            sts = 3;
            str = `-/-/${dis_cnt}/${tot_cnt}`;
        }
        return { str, sts };
    };

    const clearForm = () => {
        setFloorData([]);
        setExceptFloorData([]);
        setMaxFloor(1);
        setMaxRoom(1);
        setSelectedPGWData([]);
        setSelectedPGW([]);
        setFloorValue('');
        setRoomValue('');
    }

    
    const aptComplexSetting = () => {
        let data = SelectedPGWData;

        if (!data || data.length === 0) {
            setMaxFloor(1);
            setMaxRoom(1);
            setFloorData([]);
            setExceptFloorData([]);
            setMaxFloorGroup(1);
            SetFloorSizeData('');
            return;
        }

        let maxFloor = 1;
        let maxRoom = roomValue;
        let floorDataList = [];
        let exceptFloorDataList = [];
        let floorSize = floorValue; // 층당 그룹 크기
        let maxFloorGroup = 1; // 최대 floor_group 값

        // 🔥 `maxFloor` 먼저 계산 (최대 층 찾기)
        data.forEach(device => {
            const dvcName = device.dvc_nm;
            const match = dvcName.match(/-?(\d{3,4})호?$/);
    
            if (match) {
                const numStr = match[1]; 
                const floor = parseInt(numStr.slice(0, -2), 10); // 층 정보
                if (!isNaN(floor) && floor > maxFloor) {
                    maxFloor = floor;
                }
            }
        });
    
        // 🔥 전체 그룹 개수 계산
        maxFloorGroup = Math.ceil(maxFloor / floorSize);


        // 🔥 `maxFloor` 먼저 계산 (최대 층 찾기)
        // 각 device의 dvc_nm에서 건물, 층, 호를 추출해서 새로운 필드를 추가
        data.forEach(device => {
            const dvcName = device.dvc_nm;
            // 접두어는 임의의 단어, 그 뒤에 - 세자리 숫자 - 두자리 숫자 두자리 숫자 형식으로 가정
            const regex = /^(?:\w+)-(\d{3})-(\d{2})(\d{2})$/;
            const match = dvcName.match(regex);
            if (match) {
                const apt_building = match[1];          // 예: "101"
                const apt_floor = parseInt(match[2], 10);  // 예: "01" -> 1
                const apt_room = parseInt(match[3], 10);   // 예: "01" -> 1

                // 층 정보는 apt_floor를 사용
                const floor = parseInt(match[2], 10);
                if (!isNaN(floor) && floor > maxFloor) {
                    maxFloor = floor;
                }

                 // ✅ `floor_group`을 층 크기(floorSize) 기준으로 배정
                 let floor_group = maxFloorGroup - Math.floor((maxFloor - floor) / floorSize);

                const updatedDevice = { ...device, apt_building, apt_floor, apt_room, floor_group };
                floorDataList.push(updatedDevice);
            } else {
                exceptFloorDataList.push(device);
            }
        });

        // ✅ 층(floor) 기준으로 내림차순 정렬
        floorDataList.sort((a, b) => b.floor - a.floor);

        console.log('maxFloorGroup:', maxFloorGroup);
        console.log('maxFloor:', maxFloor);
        console.log('FloorData:', floorDataList);
    
        setMaxFloor(maxFloor);
        setMaxRoom(maxRoom);
        setFloorData(floorDataList);
        setExceptFloorData(exceptFloorDataList);
        setMaxFloorGroup(maxFloorGroup);
        SetFloorSizeData(floorSize);
    }

    useEffect(() => {
        if (SelectedGroupId && Object.keys(SelectedPGWGroupData).length > 0) {
            console.log('SelectedPGWGroupData:', SelectedPGWGroupData);
        }
    }, [SelectedGroupId, SelectedPGWGroupData]);

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);                                                                                                                                                                                                                                                                                                                                                                                                                               
    }, []);

    useEffect(() => {
        getPGWinGroupData(SelectedGroupId); // 함수 호출
    }, [SelectedGroupId]); // SelectedGroupId가 변경될 때마다 실행
    
    //데이터 콘솔로그관련
    useEffect(() => {
        showProgress('circular', 'PGW 데이터를 불러오는 중입니다.');
        // Progress를 잠시 띄운 후, hideProgress가 완료되면 데이터를 가져오는 함수
        const fetchDataAfterProgress = async () => {
            setTimeout(() => {
                hideProgress(); // Progress를 숨김
                setTimeout(async () => {
                    await getAllPGWGroupData();
                }); // hideProgress가 완료된 후 500ms 딜레이 후 데이터 로드
            }, 1000); // Progress가 1초 동안 표시됨
        };
        
        fetchDataAfterProgress(); // 비동기 함수 호출
    }, []);

    useEffect(() => {
        if (PGWGroupData.length > 0) {  // 데이터 배열의 길이가 0보다 클 때만 로그를 출력
        console.log('PGWGroupData:', PGWGroupData);
        }
    }, [PGWGroupData]);

    useEffect(() => {
        if (SelectedPGWData && SelectedPGWData.length > 0) {
            console.log('SelectedPGWData:', SelectedPGWData);
        }
    }
    , [SelectedPGWData]);

    useEffect(() => {
        if (SelectedPGW && SelectedPGW.length > 0) {
            console.log('SelectedPGW:', SelectedPGW);
        }
    }
    , [SelectedPGW]);

    return (
        <div style={{ height: '100%', overflow: 'auto' }}> {/* 높이를 100%로 설정하고 스크롤 허용 */}
            <Card sx={{ overflowX: 'auto' }}>
                {/* PGW 그룹 목록 */}
                <div style={{display:'flex', justifyContent:'left', alignItems:'stretch'}}>
                    <div style={{ width:'auto', minWidth:'250px'}}>
                        <div style={{padding:'10px', paddingBottom:'0px'}}>
                            <div style={{fontSize:'20px', fontWeight:500}}>PGW 그룹</div>
                        </div>
                        <Box 
                            sx={{
                                height: 'calc(100vh - 400px)', // 부모 컨테이너의 전체 높이를 차지
                                overflow: 'auto', // 스크롤 허용
                                flexGrow: 1, // 남은 공간을 채움
                            }}
                        >
                            <SimpleTreeView
                                selectedItems={SelectedGroupId}
                                expandedItems={expandedIds}
                                onExpandedItemsChange={handleExpandedItemsChange}
                                onItemSelectionToggle={handleItemSelectionToggle}
                            >
                                <TreeItem  
                                    itemId="0"
                                    sx={{
                                        // 선택된 상태와 마우스 오버 상태에 대해 배경색을 변경
                                        '& .MuiTreeItem-content.Mui-focused, & .MuiTreeItem-content.Mui-focused:hover': {
                                          backgroundColor: '#D1E4F6',
                                        },
                                    }}
                                    label={
                                        <div
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleItemSelectionToggle(e, '0'); // 선택 토글 함수 호출
                                            }}
                                            style={{ 
                                                fontSize:'15px', 
                                                color: SelectedGroupId === '0' ? '#F59D1C' : 'inherit',
                                            }} // 라벨 색상 변경
                                            
                                        >
                                            전체
                                        </div>
                                    }
                                >
                                    {treeItems}
                                </TreeItem >
                            </SimpleTreeView>
                        </Box>
                    </div>
                    
                    <div style={{flexGrow: 1, display:'flex', justifyContent:'left'}}>
                        <div style={{ width: '2px', backgroundColor: '#bbbbbb', minHeight: '100%' }}></div>
                        {/*PGW 목록*/}
                        <div style={{width:'100%', height:'auto', display:'flex', justifyContent:'left', overflowY:'auto',  padding:'10px'}}>                          
                            <Box sx={{flexGrow: 1, width:'auto'}}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'left', // 양 끝 정렬
                                    fontSize: '14px',
                                    padding: '10px',
                                    paddingLeft: '0px',
                                    fontWeight: '500'
                                }}>
                                    {/* 왼쪽 섹션 */}
                                    <div style={{ display: 'flex', alignItems: 'center', minWidth:'230px'}}>
                                        <div style={{ fontSize:'20px', fontWeight:'bold', color:'#42A5F5', display: 'flex', height: '30px', alignItems: 'center' }}>
                                            {
                                                SelectedPGWGroupData ? SelectedPGWGroupData.label+' 목록' : 'PGW 그룹 선택'
                                            }
                                        </div>
                                    </div>

                                    {
                                        SelectedGroupId === '0' ? (null) : (
                                            <div style={{marginLeft:'20px', display: 'inline-flex', alignItems: 'center',}}>
                                                <TextField
                                                    id='floorNum'
                                                    size="small"
                                                    variant="outlined"
                                                    autoComplete="off"
                                                    sx={{
                                                        width: '40px',
                                                        "& .MuiOutlinedInput-input": {
                                                        padding: '6px 8px 6px 4px',
                                                        fontSize: '13px',
                                                        textAlign: 'right'
                                                        }
                                                    }}
                                                    value={floorValue}
                                                    onChange={handleChange}
                                                    inputProps={{
                                                        maxLength: 3,
                                                        inputMode: 'numeric',
                                                        pattern: '[0-9]*'
                                                    }}
                                                />
                                                &nbsp;층&nbsp;&nbsp;
                                                <TextField
                                                    id='roomNum'
                                                    size="small"
                                                    variant="outlined"
                                                    autoComplete="off"
                                                    sx={{
                                                        width: '40px',
                                                        "& .MuiOutlinedInput-input": {
                                                        padding: '6px 8px 6px 4px',
                                                        fontSize: '13px',
                                                        textAlign: 'right'
                                                        }
                                                    }}
                                                    value={roomValue}
                                                    onChange={handleChange}
                                                    inputProps={{
                                                        maxLength: 3,
                                                        inputMode: 'numeric',
                                                        pattern: '[0-9]*'
                                                    }}
                                                />
                                                &nbsp;호 &nbsp;&nbsp;
                                                <Button 
                                                    variant="contained" 
                                                    sx={{margin:'0px 5px', minWidth:'50px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, fontSize:'13px', padding:'4px 4px'}}
                                                    onClick={aptComplexSetting} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                                >
                                                    설정
                                                </Button>
                                            </div>
                                        )
                                    }
                                </div>
                                <Divider />

                                <div style={{width:'100%', display:'flex', justifyContent:'left', marginTop:'10px'}}>
                                {/* 아파트 층 정보 */}
                                {(!floorData || floorData.length === 0 ) ? (
                                    // 데이터가 없을 때, 전체 영역에 한 번만 메시지 표시
                                    <TableContainer
                                        sx={{
                                            width: 'auto',
                                            borderBottom: 'none',
                                            marginRight: '20px',
                                        }}
                                    >
                                        <Table
                                            sx={{ minWidth: 'auto', whiteSpace: 'nowrap', borderBottom: 'none' }}
                                            size="small"
                                        >
                                        <TableBody>
                                            <TableRow>
                                                {/* 첫 번째 열(층) + 각 방(maxRoom) 만큼의 열을 모두 병합 */}
                                                <TableCell
                                                    colSpan={maxRoom + 1}
                                                    style={{
                                                    textAlign: 'left',
                                                    border: '1px solid rgba(224, 224, 224, 1)',
                                                    borderBottom: '1px solid rgba(224, 224, 224, 1)',
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        </TableBody>
                                        </Table>
                                    </TableContainer>
                                    ) : (
                                    // 데이터가 있을 때, 그룹별 테이블 렌더링 (각 테이블은 내용에 따라 높이가 달라짐)
                                    <TableContainer
                                        sx={{
                                            width: 'auto',
                                            display: 'flex',
                                            alignItems: 'flex-start', // 자식 요소들을 위쪽 정렬하여 내용에 따라 높이가 달라지게 함
                                            gap: '20px',
                                            overflowX: 'auto',
                                            borderBottom: 'none',
                                            marginRight: '20px',
                                        }}
                                    >
                                        {Array.from({ length: maxFloorGroup }, (_, groupIndex) => {
                                            const groupNumber = maxFloorGroup - groupIndex; // 높은 그룹부터 출력
                                            const floorSize = floorSizeData; // 층당 그룹 크기

                                            // 해당 그룹의 층 범위 계산
                                            const groupMax = maxFloor - ((maxFloorGroup - groupNumber) * floorSize);
                                            let groupMin = maxFloor - ((maxFloorGroup - groupNumber + 1) * floorSize) + 1;
                                            if (groupMin < 1) groupMin = 1;

                                            // 그룹에 해당하는 모든 층 번호 생성 (내림차순)
                                            const floorsForGroup = [];
                                            for (let floor = groupMax; floor >= groupMin; floor--) {
                                                floorsForGroup.push(floor);
                                            }

                                            return (
                                                <Table
                                                    key={`table-group-${groupNumber}`}
                                                    sx={{ minWidth: 'auto', whiteSpace: 'nowrap', borderBottom: 'none' }}
                                                    stickyHeader
                                                    aria-label={`Group ${groupNumber} Table`}
                                                    size="small"
                                                >
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={maxRoom + 1}
                                                            sx={{borderBottom: '1px solid rgba(224, 224, 224, 1)',
                                                                padding:'0px !important'
                                                            }}
                                                        >
                                                        </TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {floorsForGroup.map((floor) => (
                                                        <TableRow key={`row-${floor}`}>
                                                            {/* 층 번호 출력 */}
                                                            <TableCell
                                                                sx={{
                                                                    fontWeight: 'bold',
                                                                    textAlign: 'center',
                                                                    padding: '2px 4px',
                                                                    fontSize: '11px',
                                                                    borderRight: '1px solid rgba(224, 224, 224, 1)',
                                                                    borderLeft: '1px solid rgba(224, 224, 224, 1)',
                                                                }}
                                                            >
                                                            {floor}층
                                                            </TableCell>

                                                            {/* 해당 층의 호실 데이터 출력 */}
                                                            {
                                                                Array.from({ length: maxRoom }, (_, idx) => {
                                                                    const targetRoom = idx + 1;
                                                                    const device = floorData.find(
                                                                        (dvc) => dvc.apt_floor === floor && dvc.apt_room === targetRoom
                                                                    );

                                                                return (
                                                                    <TableCell
                                                                        key={`${floor}-${targetRoom}`}
                                                                        sx={{
                                                                            textAlign: 'center',
                                                                            fontSize: '11px',
                                                                            backgroundColor: device
                                                                            ? device.enable === 1 && device.sys_sts === 1 && device.alive === 1
                                                                                ? '#00C853'
                                                                                : device.enable === 1 && device.sys_sts === 1
                                                                                ? '#FF6D00'
                                                                                : device.enable === 1
                                                                                ? '#D50000'
                                                                                : '#9E9E9E'
                                                                            : '#F4F4F4',
                                                                            borderRight: '1px solid rgba(224, 224, 224, 1)',
                                                                            padding: '2px 4px',
                                                                        }}
                                                                    >
                                                                        {device ? device.dvc_nm : '없음'}
                                                                    </TableCell>
                                                                );
                                                            })
                                                            }
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                                </Table>
                                            );
                                        })}
                                        </TableContainer>
                                    )}
                                    <TableContainer 
                                        sx={{ 
                                            width: 'auto',
                                            borderBottom:'none',
                                            overflowX: 'hidden'  // ✅ 가로 스크롤 제거
                                        }}
                                    >
                                        <Table 
                                            sx={{
                                                whiteSpace:'nowrap', 
                                                borderBottom:'none',
                                            }} 
                                            stickyHeader 
                                            aria-label="sticky table" 
                                            size={'small'}
                                        >
                                            <TableHead>
                                            </TableHead>
                                            <TableBody>
                                            {(!exceptFloorData || exceptFloorData.length === 0)? (
                                                <TableRow>
                                                    <TableCell colSpan={13} style={{ textAlign: 'left', border:'1px solid rgba(224, 224, 224, 1)', borderBottom:'1px solid rgba(224, 224, 224, 1)' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                //구현 필요
                                                exceptFloorData.map((device, idx) => (
                                                    <TableRow key={idx}>
                                                        {/* ✅ 첫 번째 행에서만 "미분류" 타이틀을 출력하고, rowSpan 적용 */}
                                                        {idx === 0 && (
                                                            <TableCell
                                                                rowSpan={exceptFloorData.length} // 🔥 첫 번째 행에서만 적용됨
                                                                sx={{
                                                                    textAlign: 'center',
                                                                    fontWeight: 'bold',
                                                                    padding: '2px 4px',
                                                                    fontSize: '11px',
                                                                    border: '1px solid rgba(224, 224, 224, 1)',
                                                                    borderRight:'none',
                                                                }}
                                                            >
                                                                미분류
                                                            </TableCell>
                                                        )}
                                                        <TableCell
                                                            sx={{
                                                                textAlign: 'center', fontSize: '11px',
                                                                backgroundColor: device
                                                                    ? (device.enable === 1 && device.sys_sts === 1 && device.alive === 1 ? '#00C853' :
                                                                        device.enable === 1 && device.sys_sts === 1 ? '#FF6D00' :
                                                                        device.enable === 1 ? '#D50000' : '#9E9E9E')
                                                                    : '#F4F4F4',
                                                                border: '1px solid rgba(224, 224, 224, 1)',
                                                                padding: '2px 4px'
                                                            }}
                                                        >
                                                            {device ? device.dvc_nm : "없음"}
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </div>
                            </Box>
                        </div>
                    </div>
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                </div>
            </Card>
        </div>
    );
};

export default PGWFloorState;