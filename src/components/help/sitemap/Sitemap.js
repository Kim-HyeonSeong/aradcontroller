import { Chip, Collapse } from '@mui/material';
import React, { useState } from 'react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

// Menu 칩 (파란색)
const MenuChip = () => (
    <Chip
        label="Menu"
        sx={{
            width: '50px', height: '20px', color: 'white', padding: '0px',
            fontSize: '12px', borderRadius: '5px', backgroundColor: '#2196F3',
            flexShrink: 0,
            '& .MuiChip-label': { padding: '0 4px' },
        }}
    />
);

// Button 칩 (주황색)
const ButtonChip = () => (
    <Chip
        label="Button"
        sx={{
            width: '60px', height: '20px', color: 'white', padding: '0px',
            fontSize: '12px', borderRadius: '5px', backgroundColor: '#FF9800',
            flexShrink: 0,
            '& .MuiChip-label': { padding: '0 4px' },
        }}
    />
);

// Tap 칩 (녹색)
const TapChip = () => (
    <Chip
        label="Tap"
        sx={{
            width: '40px', height: '20px', color: 'white', padding: '0px',
            fontSize: '12px', borderRadius: '5px', backgroundColor: '#4CAF50',
            flexShrink: 0,
            '& .MuiChip-label': { padding: '0 4px' },
        }}
    />
);

// 트리 노드 컴포넌트
const TreeNode = ({ label, chipType = 'menu', description, children, defaultOpen = true }) => {
    const [open, setOpen] = useState(defaultOpen);
    const hasChildren = children && React.Children.count(children) > 0;

    return (
        <div>
            {/* 노드 헤더 */}
            <div
                style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    padding: chipType === 'none' ? '2px 0px' : '4px 0px', 
                    cursor: hasChildren ? 'pointer' : 'default', 
                    userSelect: 'none' }}
                onClick={hasChildren ? () => setOpen(o => !o) : undefined}
            >
                <span style={{ width: 18, display: 'flex', alignItems: 'center', color: '#666', flexShrink: 0 }}>
                    {hasChildren
                        ? (open
                            ? <ExpandMoreIcon sx={{ fontSize: 16 }} />
                            : <ChevronRightIcon sx={{ fontSize: 16 }} />)
                        : null}
                </span>
                {chipType === 'menu' ? <MenuChip /> : chipType === 'button' ? <ButtonChip /> : chipType === 'tap' ? <TapChip /> : null}
                {label && (
                    <span style={{ marginLeft: '6px', fontWeight: 'bold', color: '#171C61', fontSize: '14px' }}>
                        {label}
                    </span>
                )}
            </div>

            {/* 설명 텍스트 */}
            {description && (
                <div style={{ marginLeft: '22px', fontSize: '13px', padding: '0 0 3px 10px' }}>
                    <span style={{ fontStyle: 'normal', fontSize: '6px', verticalAlign: 'middle' }}>● </span>
                    <span style={{ fontStyle: 'italic', marginLeft:'5px' }}>{description}</span>
                </div>
            )}

            {/* 자식 노드 (트리 선 포함) */}
            {hasChildren && (
                <Collapse in={open}>
                    <div style={{
                        marginLeft: '9px',
                        paddingLeft: '16px',
                    }}>
                        {children}
                    </div>
                </Collapse>
            )}
        </div>
    );
};

const Sitemap = () => {
    return (
        <div style={{ padding: '10px 14px', fontFamily: 'sans-serif' }}>

            {/* HOME */}
            <div style={{ display: 'flex', alignItems: 'center', padding: '4px 0', gap: '6px', marginLeft: '18px' }}>
                <MenuChip />
                <span style={{ fontWeight: 'bold', color: '#171C61', fontSize: '14px' }}>1. HOME</span>
            </div>
            <div style={{ marginLeft: '23px', fontSize: '13px', padding: '0 0 6px 10px' }}>
                <span style={{ fontStyle: 'normal', fontSize: '6px', verticalAlign: 'middle' }}>● </span>
                <span style={{ fontStyle: 'italic', marginLeft:'5px'  }}>현재 운영중인 SGW, PGW, AGENT, PGW Group의 상태와 비인가 로그를 볼수 있는 대시보드</span>
            </div>

            {/* SGWs */}
            <TreeNode label="2. SGWs" chipType="menu" defaultOpen={true}>
                <TreeNode label="SGW 관리" chipType="menu" description="SGW 목록 조회, 추가, 삭제, ..." defaultOpen={true}>
                    <TreeNode chipType="button" defaultOpen={false}>
                        <TreeNode chipType="none" label="NEW" description="SGW 생성." />
                        <TreeNode chipType="none" label="DELETE" description="선택한 SGW 삭제. 연관 서비스도 함께 삭제." />
                        <TreeNode chipType="none" label="COPY" description="선택한 SGW 복사. 가상 네트워크는 복사 안됨." />
                        <TreeNode chipType="none" label="활성" description="선택한 SGW를 활성 또는 비활성. 비활성시 서비스 안됨." />
                        <TreeNode chipType="none" label="LOGIN/LOGOUT" description="선택한 SGW를 Controller에 로그인 또는 로그아웃 요청." />
                    </TreeNode>
                </TreeNode>
                <TreeNode label="SGW 설정" chipType="menu" description="SGW의 인터페이스, 터널, VLAN, Route 설정" />
                <TreeNode label="SGW 찾기" chipType="menu" description="네트워크 상에 존재하는 SGW 검색 및 등록" />
            </TreeNode>

            {/* 가상네트워크 */}
            <TreeNode label="3. 가상 네트워크(VN)" chipType="menu" defaultOpen={true}>
                <TreeNode label="가상 네트워크(VN) 관리" chipType="menu" defaultOpen={true}>
                    <TreeNode label="가상 네트워크(VN) 그룹 관리" chipType="tap"></TreeNode>
                    <TreeNode label="가상 네트워크(VN) 관리" chipType="tap" description="가상네트워크(VN) 목록 조회, 추가, 삭제, ..." defaultOpen={true}>
                        <TreeNode chipType="button" defaultOpen={false}>
                            <TreeNode chipType="none" label="NEW" description="VN 생성." />
                            <TreeNode chipType="none" label="DELETE" description="선택한 VN 삭제. SGW 또는 VN 그룹에서 사용시 삭제 안됨." />
                            <TreeNode chipType="none" label="COPY" description="선택한 VN 복사. ID, PORT 입력. NAT는 복사 안됨." />
                            <TreeNode chipType="none" label="활성" description="선택한 VN을 활성 또는 비활성. 비활성시 서비스 안됨." />
                            <TreeNode chipType="none" label="ROUTE" description="선택한 VN의 ROUTE 정보를 Default, Global Route, Inter Router로 설정." />
                            <TreeNode chipType="none" label="NEW M-VN" description="PGW 정보(이름)을 이용해서 VNG, VN, SNWG 생성 및 매핑. 1:1, n:m 생성 지원" />
                            <TreeNode chipType="none" label="M-RENAME" description="다수개의 VN의 이름을 변경룰에 맞춰 변경. 변경룰: Replace Text, Add at the front/end, REGEXP" />
                        </TreeNode>
                    </TreeNode>
                    <TreeNode label="INTER-VNF 정책 관리" chipType="tap" description="Inter-VNF 정책 목록 조회, 추가, 삭제, ..." defaultOpen={true}>
                        <TreeNode chipType="button" defaultOpen={false}>
                            <TreeNode chipType="none" label="NEW" description="Inter-VNF 정책 생성." />
                            <TreeNode chipType="none" label="DELETE" description="선택한 Inter-VNF 정책 삭제." />
                            <TreeNode chipType="none" label="COPY" description="선택한 Inter-VNF 정책 복사." />
                            <TreeNode chipType="none" label="활성" description="선택한 Inter-VNF 정책을 활성 또는 비활성. 비활성시 서비스 안됨." />
                        </TreeNode>
                    </TreeNode>
                    <TreeNode label="INTER-VNF PEER 그룹 관리" chipType="tap" description="Inter-VNF Peer 그룹 목록 조회, 추가, 삭제, ..." defaultOpen={true}>
                        <TreeNode chipType="button" defaultOpen={false}>
                            <TreeNode chipType="none" label="NEW" description="Inter-VNF Peer 그룹 생성." />
                            <TreeNode chipType="none" label="DELETE" description="선택한 Inter-VNF Peer 그룹 삭제." />
                            <TreeNode chipType="none" label="COPY" description="선택한 Inter-VNF Peer 그룹 복사." />
                            <TreeNode chipType="none" label="활성" description="선택한 Inter-VNF Peer 그룹을 활성 또는 비활성. 비활성시 서비스 안됨." />
                        </TreeNode>
                    </TreeNode>
                </TreeNode>
                <TreeNode label="서비스 네트워크(SNW) 관리" chipType="menu" defaultOpen={true}>
                    <TreeNode label="서비스 네트워크(SNW) 그룹 관리" chipType="tap"></TreeNode>
                    <TreeNode label="서비스 네트워크(SNW) 관리" chipType="tap" description="서비스 네트워크(SNW) 목록 조회, 추가, 삭제, ..." defaultOpen={true}>
                        <TreeNode chipType="button" defaultOpen={false}>
                            <TreeNode chipType="none" label="NEW" description="SNW 생성." />
                            <TreeNode chipType="none" label="DELETE" description="선택한 SNW 삭제. SNW 그룹에서 사용시 삭제 안됨." />
                            <TreeNode chipType="none" label="COPY" description="선택한 SNW 복사. ID, PORT 입력. NAT는 복사 안됨." />
                            <TreeNode chipType="none" label="활성" description="선택한 SNW을 활성 또는 비활성. 비활성시 서비스 안됨." />
                            <TreeNode chipType="none" label="M-RENAME" description="다수개의 SNW의 이름을 변경룰에 맞춰 변경. 변경룰: Replace Text, Add at the front/end, REGEXP." />
                            <TreeNode chipType="none" label="NEW-TEMPLATE" description="IoT 디바이스를 이용해서 SNW 이름룰에 맞춰 생성. SNW 미등록 IoT 디바이스만 조회 가능. 이름룰: Replace Text, Add at the front/end, REGEXP." />
                        </TreeNode>
                    </TreeNode>
                </TreeNode>
                <TreeNode label="터널 관리" chipType="menu" defaultOpen={false}></TreeNode>
            </TreeNode>

            {/* PGWs */}
            <TreeNode label="4. PGWs" chipType="menu" defaultOpen={true}>
                <TreeNode label="PGW 관리" chipType="menu" defaultOpen={true}>
                    <TreeNode label="PGW 관리" chipType="tap" description="PGW 그룹 목록 조회, 추가, 삭제, ..., PGW 그룹의 PGW 목록 조회, 추가, 삭제, ..."></TreeNode>
                    <TreeNode label="IOT DEVICE 관리" chipType="tap" description="IoT 디바이스 목록 조회, 추가, 삭제, ..." defaultOpen={true}>
                        <TreeNode chipType="button" defaultOpen={false}>
                            <TreeNode chipType="none" label="NEW" description="IoT 디바이스 생성." />
                            <TreeNode chipType="none" label="DELETE" description="선택한 IoT 디바이스 삭제. PGW에서 사용시 삭제 안됨." />
                            <TreeNode chipType="none" label="활성" description="선택한 IoT 디바이스를 활성 또는 비활성. 비활성시 서비스 안됨." />
                        </TreeNode>
                    </TreeNode>
                </TreeNode>
                <TreeNode label="PGW 펌웨어 관리" chipType="menu" description="PGW 펌웨어 목록 조회, 추가, 삭제. PGW 단말 적용." defaultOpen={false}></TreeNode>
                <TreeNode label="PGW 상태 관리" chipType="menu" description="PGW 단말의 내부 상태 조회." defaultOpen={false}></TreeNode>
                <TreeNode label="PGW 설정" chipType="menu" description="PGW 단말의 통신, 로그인, 추가 옵션 설정." defaultOpen={false}></TreeNode>
                <TreeNode label="PGW 관리" chipType="menu" defaultOpen={true}>
                    <TreeNode label="상태 조회" chipType="tap" description="현재 IoT 디바이스의 유효성 상태 조회."></TreeNode>
                    <TreeNode label="설정" chipType="tap" description="IoT 디바이스의 유효성 설정."></TreeNode>
                    <TreeNode label="설정(IMPORT)" chipType="tap" description="개통 -> Import(Bulk) -> IOT 디바이스 유효성 관리"></TreeNode>
                </TreeNode>
                <TreeNode label="IoT Device MAC Filter 관리" chipType="menu" description="IoT 디바이스의 MAC Filter 목록 조회, 추가, 삭제, ..." defaultOpen={false}></TreeNode>
            </TreeNode>

            {/* 정책 */}
            <TreeNode label="5. Policy" chipType="menu" defaultOpen={true}>
                <TreeNode label="정책 그룹 관리" chipType="menu" defaultOpen={false}></TreeNode>
                <TreeNode label="정책 관리" chipType="menu" description="정책 목록 조회, 추가, 삭제, ..." defaultOpen={true}>
                    <TreeNode chipType="button" defaultOpen={false}>
                        <TreeNode chipType="none" label="NEW" description="정책 생성." />
                        <TreeNode chipType="none" label="DELETE" description="선택한 정책 삭제." />
                        <TreeNode chipType="none" label="COPY" description="선택한 정책 복사." />
                        <TreeNode chipType="none" label="활성" description="선택한 정책을 활성 또는 비활성. 비활성시 서비스 안됨." />
                    </TreeNode>
                </TreeNode>
            </TreeNode>

            {/* Accounts */}
            <TreeNode label="6. Accounts" chipType="menu" defaultOpen={true}>
                <TreeNode label="WEB 계정 관리" chipType="menu" description="WEB에 로그인시 사용하는 계정 목록 조회, 추가, 삭제." defaultOpen={true}>
                    <TreeNode chipType="button" defaultOpen={false}>
                        <TreeNode chipType="none" label="NEW" description="WEB 계정 생성." />
                        <TreeNode chipType="none" label="DELETE" description="선택한 WEB 계정 삭제." />
                    </TreeNode>
                </TreeNode>
                <TreeNode label="PGW 인증 계정 관리" chipType="menu" description="PGW가 로그인시 사용하는 계정 목록 조회, 추가, 삭제." defaultOpen={true}>
                    <TreeNode chipType="button" defaultOpen={false}>
                        <TreeNode chipType="none" label="NEW" description="PGW 인증 계정 생성." />
                        <TreeNode chipType="none" label="DELETE" description="선택한 PGW 인증 계정 삭제." />
                    </TreeNode>
                </TreeNode>
            </TreeNode>

            {/* History */}
            <TreeNode label="7. 이력" chipType="menu" defaultOpen={true}>
                <TreeNode label="서비스/단말 이력" chipType="menu" description="서비스/단말 이력 조회." defaultOpen={false}></TreeNode>
                <TreeNode label="서비스 정책 이력" chipType="menu" description="서비스 정책 이력 조회." defaultOpen={false}></TreeNode>
                <TreeNode label="비인가 접근 로그" chipType="menu" description="비인가 로그 조회 및 비인가 패킷(MC, 포트) 설정." defaultOpen={false}></TreeNode>
                <TreeNode label="관리자 작업 이력" chipType="menu" defaultOpen={true}>
                    <TreeNode label="S-GW 이력" chipType="tap" description="SGW 설정 이력 조회."></TreeNode>
                    <TreeNode label="가상네트워크 이력" chipType="tap" description="VN 설정 이력 조회."></TreeNode>
                    <TreeNode label="가상네트워크 그룹 이력" chipType="tap" description="VN 그룹 설정 이력 조회."></TreeNode>
                    <TreeNode label="PGW 인증 계정 이력" chipType="tap" description="PGW 인증 계정 설정 이력 조회."></TreeNode>
                    <TreeNode label="P-GW 이력" chipType="tap" description="PGW 설정 이력 조회."></TreeNode>
                    <TreeNode label="P-GW 펌웨어 이력" chipType="tap" description="PGW 펌웨어 설정 이력 조회."></TreeNode>
                    <TreeNode label="관리자 이력" chipType="tap" description="관리자 설정 이력 조회."></TreeNode>
                    <TreeNode label="시스템 설정 이력" chipType="tap" description="시스템 설정 이력 조회."></TreeNode>
                </TreeNode>
            </TreeNode>

            {/* Setting */}
            <TreeNode label="8. 설정" chipType="menu" defaultOpen={true}>
                <TreeNode label="Data Security" chipType="menu" description="암호화 설정. SPN, AES(fftun), IPSEC, IPSEC-with-IKE" defaultOpen={true}>
                    <TreeNode label="IPSEC TUNNEL POLICY" chipType="tap" description="IPSEC Tunnel 정책 목록 조회, 추가, 삭제, ..."></TreeNode>
                    <TreeNode label="VPN GATEWAY/CLIENTS" chipType="tap" description="VPN 그룹 목록 조회, 추가, 삭제. VPN 그룹의 PGW 멤버 조회, 추가, 삭제."></TreeNode>
                    <TreeNode label="IKE GATEWAY PROFILES" chipType="tap" description="IKE Gateway 프로파일 목록 조회, 추가, 삭제, ..."></TreeNode>
                    <TreeNode label="IKE CRYPTO PROFILES" chipType="tap" description="IKE Crypto 프로파일 목록 조회, 추가, 삭제, ..."></TreeNode>
                    <TreeNode label="IPSEC CRYPTO PROFILES" chipType="tap" description="IPSEC Crypto 프로파일 목록 조회, 추가, 삭제, ..."></TreeNode>
                </TreeNode>
                <TreeNode label="시스템 설정" chipType="menu" description="시스템(Controller, SGW, PGW)의 기본 정보를 설정." defaultOpen={false}></TreeNode>
                <TreeNode label="백업 관리" chipType="menu" defaultOpen={true}>
                    <TreeNode label="DB BACKUP" chipType="tap" description="Controller의 DB 목록 조회, 추가, 삭제, 복원, ..." defaultOpen={true}>
                        <TreeNode chipType="button" defaultOpen={false}>
                            <TreeNode chipType="none" label="NEW" description="DB 백업 생성." />
                            <TreeNode chipType="none" label="DELETE" description="선택한 DB 삭제." />
                            <TreeNode chipType="none" label="UPLOAD" description="로컬에 있는 DB를 서버로 업로드." />
                            <TreeNode chipType="none" label="초기화" description="서버의 DB를 초기화." />
                        </TreeNode>
                    </TreeNode>
                </TreeNode>
                <TreeNode label="Network" chipType="menu" description="서버의 네트워크 설정." defaultOpen={true}>
                    <TreeNode label="ETHERNET" chipType="tap" description="인터페이스 설정 및 IPTABLE 설정." defaultOpen={false}></TreeNode>
                </TreeNode>
            </TreeNode>

            {/* 개통 */}
            <TreeNode label="9. 개통" chipType="menu" description="개통 또는 운영시 필요한 여러개의 서비스 생성과 관련된 기능." defaultOpen={true}>
                <TreeNode label="IoT Device SCAN" chipType="menu" description="등록된 PGW에 연결될 IoT 디바이스 검색 및 등록." defaultOpen={false}></TreeNode>
                <TreeNode label="Import(Bulk)" chipType="menu" description="Import Templete 파일을 이용한 서비스 등록." defaultOpen={true}>
                    <TreeNode label="PGW" chipType="tap" description="다량의 PGW와 IoT 디바이스 등록." defaultOpen={false}></TreeNode>
                    <TreeNode label="MULTI-VN" chipType="tap" description="다량의 SNW, SNW 그룹, VN, VN 그룹 생성 및 PGW와 매핑." defaultOpen={false}></TreeNode>
                    <TreeNode label="정책" chipType="tap" description="다량의 정책, 정책 그룹 생성 및 정책 그룹과 정책간 매핑." defaultOpen={false}></TreeNode>
                    <TreeNode label="가상 네트워크(VN)" chipType="tap" description="다량의 VN 그룹, VN 생성 및 VN 그룹과 VN간 매핑." defaultOpen={false}></TreeNode>
                    <TreeNode label="서비스 네트워크(SNW)" chipType="tap" description="다량의 SNW, SNW 그룹 생성 및 SNW 그룹과 SNW간 매핑." defaultOpen={false}></TreeNode>
                    <TreeNode label="IOT 디바이스 유효성 관리" chipType="tap" description="Import Template 파일을 이용한 다량의 IoT 디바이스의 유효성 설정." defaultOpen={false}></TreeNode>
                </TreeNode>
                <TreeNode label="Setup(Bulk)" chipType="menu" description="입력 정보를 이용한 서비스 등록." defaultOpen={true}>
                    <TreeNode label="VN" chipType="tap" description="다량의 VN 생성하고 SGW와 매핑, VN 그룹 생성 및 VN 그룹과 매핑." defaultOpen={false}></TreeNode>
                    <TreeNode label="MULTI-VN" chipType="tap" description="PGW 정보(이름)을 이용해서 VNG, VN, SNWG 생성 및 매핑. 1:1, n:m 생성 지원." defaultOpen={false}></TreeNode>
                    <TreeNode label="MULTI-RENAME" chipType="tap" description="다수개의 서비스(VNG, VN, SNWG, SNW, PGW, POLG, ...)의 이름을 변경룰에 맞춰 변경. 변경룰: Replace Text, Add at the front/end, REGEXP, Combination." defaultOpen={false}></TreeNode>
                    <TreeNode label="MULTI-SNW" chipType="tap" description="IoT 디바이스를 이용해서 SNW 이름룰에 맞춰 생성. SNW 미등록 IoT 디바이스만 조회 가능. 이름룰: Replace Text, Add at the front/end, REGEXP." defaultOpen={false}></TreeNode>
                </TreeNode>
            </TreeNode>

            {/* Report */}
            <TreeNode label="10. Report" chipType="menu" description="운영 결과를 보고서로 출력." defaultOpen={true}>
                <TreeNode label="단말장치(P-GW) 운영 현황" chipType="tap" description="특정 기간내 PGW의 운영 현황을 보고서로 출력." defaultOpen={false}></TreeNode>
                <TreeNode label="IOT DEVICE(CLIENT) 운영 현황" chipType="tap" description="특정 기간내 IoT 디바이스의 운영 현황을 보고서로 출력." defaultOpen={false}></TreeNode>
                <TreeNode label="비인가 CLIENT 현황 TOP5" chipType="tap" description="특정 기간내 비인가 로그 현황을 보고서로 출력." defaultOpen={false}></TreeNode>
                <TreeNode label="집선장치(S-GW) 현황" chipType="tap" description="현재 SGW의 현황을 보고서로 출력." defaultOpen={false}></TreeNode>
                <TreeNode label="단말장치(P-GW) 현황" chipType="tap" description="현재 PGW의 현황을 보고서로 출력." defaultOpen={false}></TreeNode>
                <TreeNode label="디바이스(CLIENT) 연동 현황" chipType="tap" description="현재 IoT 디바이스의 현황을 보고서로 출력." defaultOpen={false}></TreeNode>
            </TreeNode>

            {/* Help */}
            <TreeNode label="11. Help" chipType="menu" defaultOpen={true}>
                <TreeNode label="SITEMAP" chipType="tap" description="사이트의 메뉴별 위치 및 기능을 설명." defaultOpen={false}></TreeNode>
            </TreeNode>
        </div>
    );
}

export default Sitemap;