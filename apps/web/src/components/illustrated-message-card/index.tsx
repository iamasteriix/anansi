import type { ButtonProps, } from '@/_ui';
import { ThemeSheet } from '@/_ui/@core';
import { Button, Image, Text, View } from '@/_ui';


type Message =
  | { title: string; description?: string; }
  | { title?: string; description: string; };

type Props = Message & {
  imgUrl?: string;
  imgAlt?: string;
  actions?: ButtonProps | ButtonProps[];
};


export const IllustratedMessageCard = ({ imgUrl, imgAlt, title, description, actions, }: Props) => {
  return (
    <View
      theme={ themes.container }
      style={{ maxWidth: '36rem', }}
    >
      { !!(imgUrl && imgAlt) &&
        <Image
          src={ imgUrl }
          alt={ imgAlt }
          theme={ themes.illustration }
        />
      }
      <View theme={ themes.body }>
        <Text variant={{ role: 'heading', }}>{ title }</Text>
        <Text variant={{ role: 'caption', }}>{ description }</Text>
      </View>
      { actions !== undefined &&
        <View theme={ themes.footer }>
          { Array.isArray(actions)
            ? actions.map(action => <Button { ...action }/>)
            : <Button { ...actions }/>
          }
        </View>
      }
    </View>
  );
}


const themes = ThemeSheet.create({
  container: {
    alignItems: 'center',
    margin: 'auto',
    width: {
      compact: 'fluid-4',
      small: 'fluid-3',
    },
    padding: 'relative-2',
    gap: 'relative-8',
  },
  illustration: {
    width: {
      compact: 'fluid-6',
      small: 'fluid-5',
      regular: 'fluid-3',
    },
  },
  body: {
    alignItems: 'center',
    gap: 'relative-2',
    textAlign: 'center',
  },
  footer: {
    width: {
      compact: 'fluid-5',
      small: 'fluid-2',
      regular: 'fluid-1',
    },
  },
});
