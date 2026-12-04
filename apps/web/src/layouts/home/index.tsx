import { useState } from 'react';
import { Button, PageView, Text, TextField, View, } from '@/_ui';
import { Ellipsis, Folder, Menu, Plus, Search } from '@/_ui/@icons';
import { DrawerActions, ThemeSheet, useNavigation, } from '@/_ui/@core';
import { IllustratedMessageCard } from '@/components';
import images from '@/assets/images';


export const Home = () => {

  const [query, setQuery] = useState('');
  const navigation = useNavigation();

  return (
    <PageView theme={ theme.container }>

      <PageView.Toolbar
        theme={ theme.header }
        alignment='top'
      >
        <PageView.Toolbar.Slot alignment='start'>
          <Button
            onPress={ () => navigation.dispatch(DrawerActions.openDrawer()) }
            variant={ variants.button.menu }
          >
            <Button.Icon icon={ Menu }/>
          </Button>
        </PageView.Toolbar.Slot>
        <PageView.Toolbar.Slot alignment='end'>
          <View
            variant={ variants.view.settings }
            theme={ theme.settings }
          >
            <Button.Group variant={ variants.buttonGroup.header }>
              <Button variant={ variants.button.settings }>
                <Button.Icon icon={ Folder }/>
              </Button>
              <Button variant={ variants.button.settings }>
                <Button.Icon icon={ Ellipsis }/>
              </Button>
            </Button.Group>
          </View>
        </PageView.Toolbar.Slot>
      </PageView.Toolbar>

      <View theme={ theme.content }>
        <IllustratedMessageCard
          imgUrl={ images.cabinet }
          imgAlt='cabinet'
          title='Search across your library'
          description='Bring your sources together and start finding the answers you need'
          actions={{
            variant: variants.button.files,
            children: <Text>Add files</Text>
          }}
        />
      </View>

      <PageView.Toolbar
        alignment='bottom'
        theme={ theme.docker }
        style={{ maxWidth: '45rem', }}
      >
        <TextField
          variant={ variants.textfield.searchbox }
          label='Search'
        >
          <TextField.Button variant={ variants.button.upload }>
            <TextField.Button.Icon icon={ Plus }/>
          </TextField.Button>
          <TextField.Input
            value={ query }
            onChangeText={ value => setQuery(value) }
            placeholder='Search'
          />
          <TextField.Icon
            icon={ Search }
            alignment='end'
          />
        </TextField>
      </PageView.Toolbar>

    </PageView>
  );
}


const theme = ThemeSheet.create({
  container: { backgroundColor: 'base', },
  header: {
    paddingHorizontal: 'relative-3',
    paddingVertical: 'relative-2',
    gap: 'relative-2',
  },
  settings: {
    paddingHorizontal: 'fixed-16',
    paddingVertical: 'fixed-2',
    borderRadius: '2xl',
  },
  content: {
    flex: 'auto',
    alignItems: 'center',
  },
  docker: {
    marginHorizontal: 'auto',
    marginBottom: {
      compact: 'relative-2',
      regular: 'relative-6',
    },
    paddingHorizontal: 'relative-1',
    width: {
      compact: 'fluid-6',
      regular: 'fluid-3',
      large: 'fluid-3',
    },
  },
});


const variants = ThemeSheet.variants.lucidMoonsong({
  button: {
    menu: {
      radius: '2xl',
      glass: { interactive: true, },
    },
    settings: { fill: 'ghost', },
    upload: {
      fill: 'ghost',
      radius: '2xl',
      size: 'sm',
    },
    files: {
      fill: 'tonal',
      fit: 'fluid-6',
      radius: '2xl',
    },
  },
  buttonGroup: {
    header: {
      spacing: 'sm',
      orientation: 'horizontal',
    },
  },
  view: {
    settings: {
      glass: { interactive: false, },
    },
  },
  textfield: {
    searchbox: {
      radius: '2xl',
      glass: true,
      elevation: 'raised',
    },
  },
});
