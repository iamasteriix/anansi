import { useState } from 'react';
import { Button, PageView, Text, TextField, View, } from '@/_ui';
import { Ellipsis, Menu, Plus, Search } from '@/_ui/@icons';
import { ThemeSheet } from '@/_ui/@core';
import { IllustratedMessageCard } from '@/components';
import images from '@/assets/images';


type PageProps = {
  openDrawer?: () => void;
};


export const Home = ({ openDrawer }: PageProps) => {

  const [query, setQuery] = useState('');

  return (
    <PageView theme={ theme.container }>

      <PageView.Toolbar
        alignment='top'
        theme={ theme.header }
      >
        <PageView.Toolbar.Slot alignment='start'>
          <Button
            onPress={ openDrawer }
            variant={ variants.button.header }
          >
            <Button.Icon icon={ Menu }/>
          </Button>
        </PageView.Toolbar.Slot>
        <PageView.Toolbar.Slot alignment='end'>
          <Button variant={ variants.button.header }>
            <Button.Icon icon={ Ellipsis }/>
          </Button>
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
    header: {
      radius: '2xl',
      glass: { interactive: true, },
    },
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
  textfield: {
    searchbox: {
      radius: '2xl',
      glass: true,
      elevation: 'raised',
    },
  },
});
