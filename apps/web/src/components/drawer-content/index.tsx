import type { DrawerContentProps } from '@/_ui/@core';
import { Button, Image, Press, Text, View } from '@/_ui';
import { ThemeSheet } from '@/_ui/@core';
import images from '@/assets/images';


export const DrawerContent = ({
  descriptors,
  navigation: { navigate },
  state: { routes, },
}: DrawerContentProps) => {
  return (
    <View theme={ theme.container }>
      <Header/>
      <View theme={ theme.content }>
        {
          routes.map(({ key, name }) => {
            const { drawerIcon, title } = descriptors[key].options;
            return (
              <Button
                key={ key }
                onPress={ () => navigate(`${name}`) }
                variant={ variants.button.option }
              >
                <Text>{ title }</Text>
              </Button>
            );
        })}
      </View>
      <Footer/>
    </View>
  );
}


const Header = () => {
  return (
    <View theme={ theme.header }>
      <Press theme={ theme.headerCard }>
        <Text variant={{ role: 'title-lg', }}>Tuesday</Text>
      </Press>
    </View>
  );
}


const Footer = () => {
  return (
    <View theme={ theme.footer }>
      <Press theme={ theme.footerCard }>
        <Image
          src={ images.avatar_fallback }
          alt='avatar'
          theme={ theme.avatar }
        />
        <Text>Sign in</Text>
      </Press>
    </View>
  );
}


const theme = ThemeSheet.create({
  container: { flex: 'auto', },
  content: {
    width: 'fluid-6',
    height: 'fluid-6',
    paddingHorizontal: 'relative-2',
  },
  header: {
    width: 'fluid-6',
    marginBottom: 'auto',
    top: '0px',
  },
  headerCard: { padding: 'relative-3', },
  footer: {
    width: 'fluid-6',
    marginTop: 'auto',
    padding: 'relative-1',
    bottom: '0px',
  },
  footerCard: {
    flexDirection: 'row',
    padding: 'relative-2',
    gap: 'relative-2',
    borderRadius: '2xl',
  },
  avatar: {
    width: 'relative-8',
    height: 'relative-8',
    borderRadius: '2xl',
  },
});


const variants = ThemeSheet.variants.lucidMoonsong({
  button: {
    option: {
      fill: 'ghost',
      fit: 'fluid-6',
      justify: 'start',
    },
  },
});
