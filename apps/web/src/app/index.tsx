import { AppView, } from '@/_ui';
import { createDrawerNavigator, NavigationContainer } from '@/_ui/@core';
import { Home } from '@/layouts';
import { DrawerContent } from '@/components';
import { Search } from '@/_ui/@icons';


const Drawer = createDrawerNavigator();


export const App = () => {
  return (
    <AppView>
      <NavigationContainer>
        <Drawer.Navigator
          drawerContent={ DrawerContent }
          drawerType='back'
          drawerWidth={ 270 }
        >
          <Drawer.Screen
            name='Search'
            component={ Home }
            options={{
              title: 'Search',
              drawerIcon: Search,
            }}
          />
        </Drawer.Navigator>
      </NavigationContainer>
    </AppView>
  );
}