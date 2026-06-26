import React, { useEffect, useRef, useState } from "react";
import { Network } from "vis-network";
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import RemoveIcon from '@mui/icons-material/Remove';
import { Button, Card } from "@mui/material";

const TopologyManage = () => {
    const containerRef = useRef(null);
    const [network, setNetwork] = useState(null);
    const [selectedNode, setSelectedNode] = useState(null); // 현재 선택된 노드 ID
    const [sgwID, setSgwID] = useState(0); // SGW ID 카운터
    const [pgwID, setPgwID] = useState(0); // PGW ID 카운터

    // Material-UI 아이콘을 SVG로 변환
    const sgwIconUrl = './img/icon/storage_00C853.png'
    const pgwIconUrl = './img/icon/computer_00C853.png'

    // 트리형 데이터
    const tree = [
        {
            id: "SGW-1",
            label: "SGW-1",
            type: "sgw", // 노드 유형
            children: [
                {
                    id: "PGW-1",
                    label: "PGW-1",
                    type: "pgw",
                    children: [
                        { id: "PGW-3", label: "PGW-3", type: "pgw" },
                        { id: "PGW-4", label: "PGW-4", type: "pgw" },
                    ],
                },
                {
                    id: "PGW-2",
                    label: "PGW-2",
                    type: "pgw",
                },
            ],
        },
    ];

    useEffect(() => {
        const generateTreeData = (trees) => {
            const nodes = [];
            const edges = [];

            const traverse = (node, parentId = null) => {
                nodes.push({ id: node.id, label: node.label, type: node.type });

                if (parentId) {
                    edges.push({ from: parentId, to: node.id });
                }

                if (node.children) {
                    node.children.forEach((child) => traverse(child, node.id));
                }
            };

            trees.forEach((rootNode) => traverse(rootNode));

            return { nodes, edges };
        };

        const { nodes, edges } = generateTreeData(tree);
        const data = { nodes, edges };

        // 네트워크 옵션 설정
        const options = {
            interaction: {
                dragNodes: true,
                zoomView: true,
            },
            layout: {
                hierarchical: {
                    direction: "UD", // 상단 -> 하단
                    sortMethod: "directed",
                },
            },
            nodes: {
                shape: "image",
                font: {
                    color: "black",
                    size: 14,
                    align: "bottom", // 아이콘 아래에 텍스트 표시
                },
            },
            edges: {
                color: "#848484",
                smooth: true,
                arrows: { to: { enabled: true } },
            },
        };

        // 노드 스타일 추가
        data.nodes.forEach((node) => {
            if (node.type === "sgw") {
                node.image = sgwIconUrl; // SGW 아이콘
            } else if (node.type === "pgw") {
                node.image = pgwIconUrl; // PGW 아이콘
            }
        });

        const net = new Network(containerRef.current, data, options);

        // 노드 선택 이벤트 리스너
        net.on("click", (params) => {
            if (params.nodes.length > 0) {
                setSelectedNode(params.nodes[0]); // 클릭된 노드 ID 저장
            } else {
                setSelectedNode(null); // 선택 해제
            }
        });

        setNetwork(net);

        return () => {
            net.destroy();
        };
    }, []);

    // 초기화 시 최대 ID 값을 계산하여 SGW와 PGW ID를 설정
    useEffect(() => {
        const getMaxId = (nodes, prefix) => {
            let maxId = 0;
    
            const traverse = (nodeList) => {
                nodeList.forEach((node) => {
                    if (node.id.startsWith(prefix)) {
                        const idValue = parseInt(node.id.split("-")[1], 10);
                        maxId = Math.max(maxId, idValue);
                    }
    
                    if (node.children) {
                        traverse(node.children); // 재귀적으로 탐색
                    }
                });
            };
    
            traverse(nodes);
            return maxId;
        };
    
        // SGW와 PGW의 최대 ID 값을 계산
        setSgwID(getMaxId(tree, "SGW") + 1);
        setPgwID(getMaxId(tree, "PGW") + 1);
    }, []);

    const handleAddNode = () => {
        if (!network) return;

        const nodes = network.body.data.nodes;
        const edges = network.body.data.edges;

        if (selectedNode) {
            // PGW 추가
            const newId = `PGW-${pgwID}`;
            nodes.add({
                id: newId,
                label: `PGW-${pgwID}`,
                shape: "image",
                image: pgwIconUrl,
            });
            edges.add({ from: selectedNode, to: newId });
            setPgwID((prev) => prev + 1); // PGW ID 증가
        } else {
            // SGW 추가
            const newId = `SGW-${sgwID}`;
            nodes.add({
                id: newId,
                label: `SGW-${sgwID}`,
                shape: "image",
                image: sgwIconUrl,
            });
            setSgwID((prev) => prev + 1); // SGW ID 증가
        }
    };

    // 노드 및 하위 노드 삭제
    const handleRemoveNode = () => {
        if (!network || !selectedNode) return;
    
        const nodes = network.body.data.nodes;
        const edges = network.body.data.edges;
    
        // 하위 노드를 재귀적으로 탐색하여 삭제
        const getAllChildNodes = (nodeId) => {
            const childNodes = edges
                .get()
                .filter((edge) => edge.from === nodeId)
                .map((edge) => edge.to);
    
            return childNodes.reduce(
                (acc, childId) => [...acc, childId, ...getAllChildNodes(childId)],
                []
            );
        };
    
        // 삭제할 노드 및 하위 노드 확인
        const nodesToRemove = [selectedNode, ...getAllChildNodes(selectedNode)];
    
        // 삭제한 노드가 SGW인지 PGW인지 확인
        const selectedNodeType = selectedNode.startsWith("SGW") ? "sgw" : "pgw";
    
        // 삭제 수행
        nodes.remove(nodesToRemove);
        edges.remove(edges.get().filter((edge) => nodesToRemove.includes(edge.from) || nodesToRemove.includes(edge.to)));
    
        // ID 감소 처리
        if (selectedNodeType === "sgw") {
            setSgwID((prev) => (prev > 0 ? prev - 1 : 0)); // ID를 0 이하로 감소시키지 않음
        } else if (selectedNodeType === "pgw") {
            setPgwID((prev) => (prev > 0 ? prev - 1 : 0));
        }
    
        setSelectedNode(null); // 선택된 노드 초기화
    };


    return (
        <div style={{ width: '100%'}}>
            <Card style={{padding:'10px', margin:'10px'}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div>
                        <h2 style={{marginLeft:'5px', color:'#42A5F5'}}>토폴로지</h2>
                    </div>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center', padding:'10px'}}>
                        <Button
                            variant="contained"
                            sx={{margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                            ,padding:'4px 8px', fontSize:'14px', 
                        }}
                            onClick={handleAddNode}
                        >
                            <PlaylistAddIcon />&nbsp;ADD
                        </Button>
                        <Button
                            variant="contained"
                            sx={{
                                margin: '0px 5px',
                                background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'},
                                // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                                //cursor: selected.length > 0 ? "pointer" : "not-allowed",
                                padding:'4px 8px', fontSize:'14px'
                            }}
                            onClick={handleRemoveNode}
                            disabled={!selectedNode} // 클릭된 노드가 없으면 비활성화
                        >
                            <RemoveIcon />&nbsp;REMOVE
                        </Button>
                    </div>
                </div>

                <div style={{ width: "100%", height: "500px" }}>
                    <div
                        ref={containerRef}
                        style={{ height: "500px", border: "1px solid #ddd" }}
                    />
                </div>
            </Card>
        </div>
    );
};

export default TopologyManage;