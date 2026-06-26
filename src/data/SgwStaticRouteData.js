export const getSgwStaticRouteData = () => ({
    testSgwStaticRouteData: [
      {
        message: [
          {
            sgw_id: 100,
            static_route_list: [
              {
                vrf_id: 100,
                ip_address: '30.30.30.1',
                netmask: 32,
                gtw_ip_address: '111.11.0.1',
                gtw_intf_name: '',
                tag: 10,
                distance: 255,
                desc: 'desc static route...',
              },
              {
                vrf_id: 200,
                ip_address: '30.30.30.1',
                netmask: 32,
                gtw_ip_address: '111.11.0.2',
                gtw_intf_name: '',
                tag: 10,
                distance: 255,
                desc: 'desc static route...',
              },
              {
                vrf_id: 300,
                ip_address: '30.30.30.1',
                netmask: 32,
                gtw_ip_address: '',
                gtw_intf_name: 'ge1',
                tag: 10,
                distance: 255,
                desc: 'desc static route...',
              },
            ],
          },
        ],
      },
    ],
});
  